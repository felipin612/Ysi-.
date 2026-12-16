#!/usr/bin/env python3
"""Convierte el guion (storyboard con 'narracion' por escena) en trabajo de voz y, después,
fija la duración real de cada escena según su audio.

  python pipeline/assemble.py tts <media/ID/storyboard.json>     -> escribe jobs/tts/<ID>.json
  python pipeline/assemble.py dur <media/ID/storyboard.json>     -> pone audio y dur en cada escena
"""
import json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
RESPIRO = 0.10   # s antes de la voz en cada escena (antes 0.15)
PAUSA = 0.22     # s después de la voz (antes 0.35; R11 del GATE pide >= 0.2)
MUDO_MAX = 0.5   # s de silencio extra como máximo para completar la animación (antes sin tope)
MIN_DUR = {"escena3d": 3.0, "gancho": 3.0, "dialogo": 2.5, "escenario": 2.5, "titulo": 2.2, "numero": 2.8, "barras": 4.5, "linea": 4.5, "lista": 4.0, "linea_tiempo": 5.0, "iconos": 4.0,
           "comparacion": 4.5, "cita": 4.0, "cierre": 3.0, "pregunta": 2.5, "personaje": 2.5, "planeta": 3.0, "texto": 2.5}


def tts(sb_path):
    sbp = ROOT / sb_path
    sb = json.loads(sbp.read_text())
    sid = sb["id"]
    items = []
    # 13/12 (Felipe): temas argentinos (categoría H o "acento": "argentino") los narra la voz argentina (perfil narrador_ar);
    # el resto, MARCOS. 16/12 23:20 (Felipe): narrador_ar = MARTIN (cordobés, ElevenLabs); Juanchi pasa a secundaria.
    argentino = sb.get("categoria") == "H" or sb.get("acento") == "argentino"
    for i, s in enumerate(sb["escenas"], 1):
        s.setdefault("id", f"s{i:02d}")
        if s.get("narracion"):
            items.append({"name": s["id"], "text": s["narracion"].replace("*", ""), "voz": ("narrador_ar" if argentino and s.get("voz", "narrador") == "narrador" else s.get("voz", "narrador")),
                          "exaggeration": s.get("emocion", sb.get("emocion", 0.55))})
    sbp.write_text(json.dumps(sb, ensure_ascii=False, indent=1))
    job = {"id": sid, "formato": sb.get("formato", "16:9"), "out_dir": f"media/{sid}/voz", "items": items, "done": False}
    jp = ROOT / f"jobs/tts/{sid}.json"
    jp.parent.mkdir(parents=True, exist_ok=True)
    jp.write_text(json.dumps(job, ensure_ascii=False, indent=1))
    print(jp)


def dur(sb_path):
    sbp = ROOT / sb_path
    sb = json.loads(sbp.read_text())
    sid = sb["id"]
    # 16/12 (Felipe: "eliminá las pausas innecesariamente largas... silencios artificiales"): respiro y pausa más cortos
    # (se escriben en el storyboard para que Video.jsx, ritmo.py y gate.py usen los mismos valores) y tope al relleno mudo
    # que agregaba MIN_DUR cuando la narración era más corta que la animación (hasta 2-3 s de silencio por escena).
    lead = sb.setdefault("respiro", RESPIRO)
    jp = ROOT / f"jobs/tts/{sid}.json"
    res = {r["name"]: r for r in json.loads(jp.read_text()).get("results", [])} if jp.exists() else {}
    for s in sb["escenas"]:
        if s["id"] in res:
            s["palabras"] = res[s["id"]].get("palabras", [])
            s["verificacion_voz"] = res[s["id"]].get("verificacion")
        wav = ROOT / f"media/{sid}/voz/{s['id']}.wav"
        if s.get("narracion") and wav.exists():
            a = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)]).decode())
            s["audio"] = str(wav.relative_to(ROOT))
            pausa = s.setdefault("pausa", PAUSA)
            hablado = a + lead + pausa
            s["dur"] = round(max(hablado, min(MIN_DUR.get(s["tipo"], 2.5), hablado + MUDO_MAX)), 2)
        else:
            s.setdefault("dur", MIN_DUR.get(s["tipo"], 2.5))
    sb["duracion_total"] = round(sum(s["dur"] for s in sb["escenas"]), 2)
    sbp.write_text(json.dumps(sb, ensure_ascii=False, indent=1))
    print(sid, sb["duracion_total"], "s")


if __name__ == "__main__":
    {"tts": tts, "dur": dur}[sys.argv[1]](sys.argv[2])
