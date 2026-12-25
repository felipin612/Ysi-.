#!/usr/bin/env python3
"""Arma las entradas de voz_conector.yml y media/<ID>/voz_el/_manifest.json desde el estado del conector de ElevenLabs.

Uso: python pipeline/voz_entradas.py <ID> <respuesta creative_get_flow_run_status .json> <salida_dispatch.json>
La salida lleva firmas de URL: va FUERA del repo y se borra después de disparar el workflow (nunca se sube):
  gh api -X POST repos/<repo>/actions/workflows/voz_conector.yml/dispatches --input <salida_dispatch.json>
25/12: para muchas frases (largos), una lista de texto de hasta 17 frases (creative_add_flow_list_node) conectada a un nodo tts
(creative_add_flow_node con connect_from: aunque devuelva un error de esquema, el nodo queda creado) y creative_run_flow_nodes
por lista, de a una: con 51 el conector responde 429 y no cobra. Un solo estado con todas las sesiones sirve para este script.
24/12: content_url y download_url ahora suman response-content-disposition; la URL simple viene en thumbnail_url.
"""
import datetime, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
PAT = re.compile(r"https://elevenlabsusercontent\.com/database/workspace/([^/]+)/content_generation/([^/]+)/([^/]+)"
                 r"/content\.mp3\?Expires=(\d+)&KeyName=assets-cdn-key-1&Signature=([^&]+)$")
pid, estado, salida = sys.argv[1:4]
if ROOT in pathlib.Path(salida).resolve().parents:
    sys.exit("la salida lleva firmas: elegir una ruta fuera del repo")
d = json.loads(pathlib.Path(estado).read_text())
items = json.loads((ROOT / f"jobs/tts/{pid}.json").read_text())["items"]
gens = {g["prompt"].strip(): g for g in d["generations"] if g["status"] == "completed" and g.get("prompt")}   # los nodos de lista devuelven un "iterator" sin prompt
pares, frases, exps, ws = [], {}, [], None
for it in items:
    g = gens.get(it["text"].strip())
    if not g:
        sys.exit(f"falta la frase {it['name']}: {it['text']}")
    m = next((x for x in (PAT.match(g.get(k) or "") for k in ("thumbnail_url", "content_url")) if x), None)
    if not m:
        sys.exit(f"{it['name']}: ninguna URL con el formato simple")
    ws, ses, gen, exp, sig = m.groups()
    exps.append(exp)
    pares.append(f"{pid}/{it['name']}={ses}/{gen}/{sig}")
    frases[it["name"]] = {"text": it["text"], "generation_id": gen}
if len(set(exps)) > 1:
    sys.exit(f"las URLs vencen en momentos distintos {set(exps)}: el workflow usa un solo Expires; pedir el estado de nuevo")
man = ROOT / f"media/{pid}/voz_el/_manifest.json"
man.parent.mkdir(parents=True, exist_ok=True)
man.write_text(json.dumps({"motor": "elevenlabs-conector", "nota": "Frases generadas con el conector de ElevenLabs (plan Creator). "
               "Las bajó voz_conector.yml; tts.py las usa si el texto coincide.", "modelo": d["generations"][0]["model_id"],
               "creado": datetime.date.today().isoformat(), "frases": frases}, ensure_ascii=False, indent=1))
pathlib.Path(salida).write_text(json.dumps({"ref": "main", "inputs": {"frases": " ".join(pares), "expira": exps[0], "workspace": ws}}))
print(f"{len(pares)} frases listas")
