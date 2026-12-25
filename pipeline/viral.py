#!/usr/bin/env python3
"""Sistema de creación viral autónomo (orden de Felipe, correo 21/12/2026 01:00 ART). Guía: research/r020_sistema_viral.md

Seis fases, todas a cargo de Jarvis (Felipe no elige temas, preguntas ni referencias):
  1 Investigación: 10 preguntas candidatas -> evaluación en 5 criterios -> elección AUTOMÁTICA de la de mayor puntaje
  2 Guion de ~30 s: ENGANCHE + SENCILLO + PREGUNTA (cierra con una pregunta que invita a comentar)
  3 Investigación visual: cada escena con referencia usada de verdad (no una lista suelta)
  4 Producción automática (el pipeline de siempre: voz, render, SFX, limpieza, GATE)
  5 Control de calidad con las 7 preguntas de Felipe (corregir y reevaluar hasta cumplir)
  6 Aprendizaje: aprendizaje.py cruza `meta.viral` con las métricas (ver dimensiones "sistema_viral" y "pregunta_tipo")

Uso:
  python pipeline/viral.py descubrir data/viral/<fecha>_descubrimiento.json
      Valida las 10 candidatas, calcula puntajes, elige la mayor (desempate: curiosidad, luego atención) y escribe
      la selección en el mismo archivo. Con --banco agrega la elegida a ideas/banco.json (prioridad viral, sin
      verificar) para que el ciclo de Producción la tome.
  python pipeline/viral.py check media/<ID>/meta.json [media/<ID>/storyboard.json]
      Controla meta.viral (fases 1-5). Escribe data/qc/<ID>_viral.json. Imprime VIRAL OK / VIRAL FALLA.
Lo ejecuta el ciclo de Producción antes de subir el pedido (junto con guion_check.py y miniatura_check.py).
"""
import json, pathlib, re, sys, datetime

ROOT = pathlib.Path(__file__).resolve().parents[1]
TZ = datetime.timezone(datetime.timedelta(hours=-3))
NOW = lambda: datetime.datetime.now(TZ).isoformat(timespec="seconds")

CRITERIOS = ["curiosidad", "atencion", "interes_general", "comentarios_compartidos", "historia"]
PREGUNTAS_QC = ["gancho_potente", "primeros_segundos_curiosidad", "mantiene_atencion", "guion_facil",
                "sin_partes_innecesarias", "imagenes_acompanan", "final_genera_interaccion"]
TIPOS = ["problema", "pregunta", "contradiccion", "curiosidad", "situacion"]


def norm(t):
    return re.sub(r"\s+", " ", (t or "").replace("*", "").lower()).strip()


def total(c):
    return sum(c[k] for k in CRITERIOS)


def descubrir(path, banco=False):
    p = pathlib.Path(path)
    d = json.loads(p.read_text())
    fallas = []
    cand = d.get("candidatas", [])
    if len(cand) != 10:
        fallas.append(f"hacen falta exactamente 10 candidatas (hay {len(cand)})")
    if not d.get("investigacion", {}).get("fuentes"):
        fallas.append("investigacion.fuentes vacío: la fase 1 parte de datos propios + tendencias con fuente")
    if not d.get("investigacion", {}).get("analisis_propio"):
        fallas.append("falta investigacion.analisis_propio (nicho, videos anteriores, estadísticas)")
    vistos = set()
    for i, c in enumerate(cand, 1):
        et = f"candidata {i}"
        if not norm(c.get("pregunta")) or len(c["pregunta"].split()) > 18:
            fallas.append(f"{et}: pregunta vacía o de más de 18 palabras")
        if norm(c.get("pregunta")) in vistos:
            fallas.append(f"{et}: pregunta repetida")
        vistos.add(norm(c.get("pregunta")))
        if c.get("tipo") not in TIPOS:
            fallas.append(f"{et}: tipo debe ser uno de {TIPOS}")
        if not c.get("tema") or not c.get("por_que"):
            fallas.append(f"{et}: faltan tema o por_que (de dónde sale: dato propio o tendencia)")
        pt = c.get("puntajes", {})
        if any(not isinstance(pt.get(k), int) or not 1 <= pt[k] <= 5 for k in CRITERIOS):
            fallas.append(f"{et}: puntajes 1-5 en {CRITERIOS}")
        else:
            c["total"] = total(pt)
    if fallas:
        for f in fallas:
            print("FALLA:", f)
        print("DESCUBRIMIENTO FALLA")
        return 1
    orden = sorted(cand, key=lambda c: (-c["total"], -c["puntajes"]["curiosidad"], -c["puntajes"]["atencion"]))
    top = orden[0]
    d["seleccion"] = {"pregunta": top["pregunta"], "total": top["total"], "de": 25, "elegida_por": "automático (mayor puntaje)",
                      "ranking": [[c["total"], c["pregunta"]] for c in orden], "fecha": NOW()}
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1))
    print(f"ELEGIDA ({top['total']}/25): {top['pregunta']}")
    if banco:
        bp = ROOT / "ideas" / "banco.json"
        b = json.loads(bp.read_text())
        ids = [int(re.sub(r"\D", "", i["id"]) or 0) for i in b["ideas"]]
        nid = f"I{max(ids) + 1:03d}"
        b["ideas"].append({"id": nid, "categoria": top.get("categoria", "D"), "titulo_provisional": top["pregunta"],
                           "serie": "viral", "puntajes": top["puntajes"], "puntaje_total": top["total"],
                           "estado": "banco", "formato": "corto", "creada": NOW()[:10],
                           "creada_por": "sistema viral (viral.py, orden 21/12)", "prioridad": "viral",
                           "nota": f"Elegida automáticamente entre 10 ({p.name}). Tema: {top['tema']}. Datos SIN verificar: el Verificador los busca antes del guion.",
                           "piezas": []})
        bp.write_text(json.dumps(b, ensure_ascii=False, indent=2))
        print(f"agregada al banco como {nid} (prioridad viral)")
    print("DESCUBRIMIENTO OK")
    return 0


def check(meta_path, sb_path=None):
    mp = pathlib.Path(meta_path)
    meta = json.loads(mp.read_text())
    sbp = pathlib.Path(sb_path) if sb_path else mp.with_name("storyboard.json")
    sb = json.loads(sbp.read_text()) if sbp.exists() else {}
    pid = meta.get("id") or mp.parent.name
    v = meta.get("viral")
    fallas, avisos = [], []
    if not v:
        fallas.append("falta meta.viral")
    else:
        # Fase 1
        f1 = v.get("fase1", {})
        ref = f1.get("descubrimiento")
        if not ref or not (ROOT / ref).exists():
            fallas.append("fase1.descubrimiento debe apuntar a un archivo existente de data/viral/")
        else:
            d = json.loads((ROOT / ref).read_text())
            sel = d.get("seleccion", {})
            if not sel:
                fallas.append("el descubrimiento no tiene selección (correr viral.py descubrir)")
            elif norm(f1.get("pregunta")) != norm(sel.get("pregunta")):
                # Orden 21/12: "si no se puede verificar, se pasa a la siguiente del ranking". Vale solo si TODAS las de mayor
                # total ya tienen pieza propia en media/; en un empate de total hay que escribir fase1.desempate.
                rk = {norm(q): tot for tot, q in sel.get("ranking", [])}
                mia = rk.get(norm(f1.get("pregunta")))
                hechas = set()
                for o in (ROOT / "media").glob("S*/meta.json"):
                    if o.parent.name != pid:
                        hechas.add(norm(((json.loads(o.read_text()).get("viral") or {}).get("fase1") or {}).get("pregunta")))
                if mia is None or any(tot > mia and q not in hechas for q, tot in rk.items()):
                    fallas.append("fase1.pregunta no coincide con la elegida automáticamente ni es la siguiente del ranking (la elige el puntaje, no a mano)")
                elif any(tot == mia and q not in hechas and q != norm(f1.get("pregunta")) for q, tot in rk.items()) and not f1.get("desempate"):
                    fallas.append("fase1: empate de puntaje en el ranking; falta fase1.desempate (por qué esta)")
        # Fase 2
        f2 = v.get("fase2", {})
        txt = " ".join(e.get("narracion", "") for e in sb.get("escenas", [])) if sb else ""
        pals = len(re.findall(r"\w+", txt.replace("*", "")))
        dur = sb.get("duracion_s") or meta.get("duracion_s")
        if sb and not (25 <= (dur or pals / 2.6) <= 45):
            fallas.append(f"guion de ~30 s: duración {dur or round(pals/2.6)} s fuera de 25-45 s")
        for k in ("enganche", "sencillo", "pregunta"):
            if not f2.get(k):
                fallas.append(f"fase2.{k}: explicar cómo cumple el principio")
        pf = f2.get("pregunta_final", "")
        if not pf or "?" not in pf:
            fallas.append("fase2.pregunta_final debe ser una pregunta (con ?) que invite a comentar")
        elif sb and norm(pf).strip("¿? ") not in norm(txt):
            fallas.append("fase2.pregunta_final no está en la narración")
        if sb:
            primera = re.split(r"(?<=[.!?])\s+", txt.strip())[0] if txt.strip() else ""
            if re.match(r"(hola|bienvenid|en este video|hoy te voy|hoy vamos|soy )", norm(primera)):
                fallas.append("la primera frase es introducción/saludo: prohibido (ENGANCHE)")
        # Fase 3
        f3 = v.get("fase3", {})
        inv = f3.get("investigacion", [])
        if len(inv) < 3:
            fallas.append("fase3.investigacion: al menos 3 referencias visuales investigadas (qué se vio, de dónde y qué se toma)")
        for r in inv:
            if not all(r.get(k) for k in ("referencia", "fuente", "se_toma")):
                fallas.append("fase3: cada referencia lleva referencia, fuente y se_toma (sin copiar, regla 7)")
                break
        uso = f3.get("uso", [])
        n_esc = len(sb.get("escenas", [])) if sb else 0
        if n_esc and len({u.get("escena") for u in uso}) < n_esc:
            fallas.append(f"fase3.uso: cada una de las {n_esc} escenas necesita su recurso visual (escena, recurso, herramienta)")
        # Fase 5
        f5 = v.get("fase5", {})
        resp = f5.get("respuestas", {})
        faltan = [k for k in PREGUNTAS_QC if k not in resp]
        if faltan:
            fallas.append(f"fase5.respuestas sin: {faltan}")
        no = [k for k in PREGUNTAS_QC if resp.get(k) is not True]
        if no:
            fallas.append(f"fase5: preguntas sin cumplir ({no}): corregir y reevaluar; no se publica así")
        if f5.get("ciclos", 0) < 1 or not f5.get("ajustes"):
            fallas.append("fase5.ciclos >= 1 y ajustes (qué se corrigió; si nada, por qué no hacía falta)")
        if not v.get("hipotesis_aprendizaje"):
            avisos.append("falta viral.hipotesis_aprendizaje (qué técnica nueva prueba esta pieza, fase 6)")
    inf = {"id": pid, "fecha": NOW(), "ok": not fallas, "fallas": fallas, "avisos": avisos}
    out = ROOT / "data" / "qc" / f"{pid}_viral.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(inf, ensure_ascii=False, indent=1))
    for f in fallas:
        print("FALLA:", f)
    for a in avisos:
        print("AVISO:", a)
    print("VIRAL OK" if not fallas else "VIRAL FALLA", f"({pid})")
    return 0 if not fallas else 1


def main(a):
    if len(a) >= 2 and a[0] == "descubrir":
        return descubrir(a[1], "--banco" in a)
    if len(a) >= 2 and a[0] == "check":
        return check(a[1], a[2] if len(a) > 2 else None)
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
