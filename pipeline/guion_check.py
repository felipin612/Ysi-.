#!/usr/bin/env python3
"""Control de guion dinámico y divertido (orden de Felipe, correo 16/12/2026 22:11 ART).

"Guiones más dinámicos y divertidos, no solo un guion simple, corto y explicativo; que tenga entusiasmo
y que te den ganas de ver el video." Guía completa: research/r016_guiones_dinamicos.md.

Uso:
  python pipeline/guion_check.py storyboard media/<ID>/storyboard.json [media/<ID>/meta.json]
      Revisa la narración y meta.guion_vivo ANTES de subir el pedido. Escribe data/qc/<ID>_guion.json.
      Imprime GUION OK o GUION FALLA (sale 1). Los AVISOS no frenan, pero se cuentan en el informe.
"""
import json, pathlib, re, sys, unicodedata, datetime

ROOT = pathlib.Path(__file__).resolve().parents[1]
NOW = lambda: datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).isoformat(timespec="seconds")

HERRAMIENTAS = ["segunda_persona", "comparacion", "escalada", "humor", "reaccion", "giro", "remate"]
MIN_HERRAMIENTAS = 5
# Frases de manual que matan el entusiasmo.
PROHIBIDAS = [
    "en este video", "hoy vamos a ver", "hoy veremos", "es importante destacar", "cabe destacar", "cabe mencionar",
    "en conclusion", "en resumen", "a continuacion", "sin mas preambulo", "hola a todos", "bienvenidos",
]
SEGUNDA = re.compile(r"\b(tu|tus|te|ti|vos|tenes|sabes|sabias|imagina|imaginate|mira|fijate|piensa|pensa|"
                     r"usted|ustedes|tuyo|tuya|contigo|tienes|puedes|podes|ves|viste|crees|creias)\b")
CONECTORES = ["y ahi", "pero ojo", "resulta que", "lo mas loco", "a ver", "spoiler", "espera", "y no solo",
              "pero eso no", "ahora bien", "y adivina", "y sabes que", "sabias que", "imagina", "ojo que"]


def norm(t):
    t = unicodedata.normalize("NFD", (t or "").lower())
    return "".join(c for c in t if unicodedata.category(c) != "Mn").replace("*", "")


def frases(texto):
    return [f.strip() for f in re.split(r"(?<=[.!?…])\s+", texto or "") if f.strip()]


def revisar(sb, meta):
    fallas, avisos, medidas = [], [], {}
    narr = [e.get("narracion", "") for e in sb.get("escenas", []) if e.get("narracion")]
    todo = " ".join(narr)
    t = norm(todo)
    fr = frases(todo)
    medidas["escenas_con_voz"] = len(narr)
    medidas["frases"] = len(fr)

    gv = (meta or {}).get("guion_vivo")
    if not isinstance(gv, dict):
        fallas.append("falta meta.guion_vivo (ver research/r016_guiones_dinamicos.md)")
        gv = {}
    herr = [h for h in gv.get("herramientas", []) if h in HERRAMIENTAS]
    medidas["herramientas"] = herr
    if len(set(herr)) < MIN_HERRAMIENTAS:
        fallas.append(f"usa {len(set(herr))} herramientas de 7 (mínimo {MIN_HERRAMIENTAS})")
    for k in ("tono", "giro", "remate"):
        if gv and not gv.get(k):
            fallas.append(f"meta.guion_vivo.{k} vacío")

    # Lo declarado tiene que estar en la narración de verdad (al menos 2 palabras significativas).
    def aparece(s):
        pal = [p for p in re.findall(r"[a-z0-9ñ]+", norm(s)) if len(p) > 3]
        return not pal or sum(p in t for p in pal) >= min(2, len(pal))
    for k in ("comparaciones", "chistes"):
        for s in gv.get(k, []) or []:
            if not aparece(s):
                fallas.append(f"{k[:-1]} declarado que no está en la narración: '{s[:50]}'")
    for k in ("giro", "remate"):
        if gv.get(k) and not aparece(gv[k]):
            fallas.append(f"{k} declarado que no está en la narración")
    if "comparacion" in herr and not gv.get("comparaciones"):
        fallas.append("declara 'comparacion' pero no lista ninguna en guion_vivo.comparaciones")
    if "humor" in herr and not gv.get("chistes"):
        fallas.append("declara 'humor' pero no lista ningún chiste en guion_vivo.chistes")

    # Segunda persona: al espectador se le habla.
    n2 = len(SEGUNDA.findall(t))
    medidas["segunda_persona"] = n2
    if n2 < 2:
        fallas.append(f"casi no se le habla al espectador (segunda persona: {n2}, mínimo 2)")

    # Preguntas y exclamaciones: energía.
    n_pe = sum(1 for f in fr if f.endswith(("?", "!")) or "¿" in f or "¡" in f)
    medidas["preguntas_exclamaciones"] = n_pe
    minimo_pe = max(2, len(narr) // 3)
    if n_pe < minimo_pe:
        fallas.append(f"pocas preguntas/exclamaciones ({n_pe}, mínimo {minimo_pe} para {len(narr)} escenas)")

    # Conectores de charla.
    n_con = sum(t.count(c) for c in CONECTORES)
    medidas["conectores"] = n_con
    if n_con < 2:
        avisos.append(f"pocos conectores de charla ({n_con}); usar 'y ahí…', 'pero ojo…', 'resulta que…'")

    # Frases de manual.
    mal = [p for p in PROHIBIDAS if p in t]
    if mal:
        fallas.append(f"frases de manual prohibidas: {mal}")

    # Variedad de ritmo: no 3 frases seguidas planas de largo parecido.
    largos = [len(f.split()) for f in fr]
    medidas["palabras_por_frase"] = largos
    planas = 0
    for i in range(len(fr) - 2):
        tri = fr[i:i + 3]
        ls = largos[i:i + 3]
        if all(f.endswith(".") for f in tri) and max(ls) - min(ls) <= 3:
            planas += 1
    medidas["tramos_planos"] = planas
    if planas >= 2:
        fallas.append(f"{planas} tramos de 3 frases planas seguidas (mismo largo, sin pregunta ni exclamación)")
    elif planas == 1:
        avisos.append("1 tramo de 3 frases planas seguidas")
    if largos and not any(l <= 6 for l in largos):
        avisos.append("ninguna frase corta de golpe (≤ 6 palabras)")
    largas = [l for l in largos if l > 22]
    if largas:
        avisos.append(f"{len(largas)} frases de más de 22 palabras (cortar para el oído)")

    return fallas, avisos, medidas


def main(argv):
    if len(argv) < 2 or argv[0] != "storyboard":
        print(__doc__)
        return 2
    sb_path = pathlib.Path(argv[1])
    meta_path = pathlib.Path(argv[2]) if len(argv) > 2 else sb_path.with_name("meta.json")
    sb = json.loads(sb_path.read_text())
    meta = json.loads(meta_path.read_text()) if meta_path.exists() else {}
    pid = meta.get("id") or sb.get("id") or sb_path.parent.name
    fallas, avisos, medidas = revisar(sb, meta)
    inf = {"id": pid, "fecha": NOW(), "ok": not fallas, "fallas": fallas, "avisos": avisos, "medidas": medidas,
           "guia": "research/r016_guiones_dinamicos.md"}
    out = ROOT / "data" / "qc" / f"{pid}_guion.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(inf, ensure_ascii=False, indent=1))
    for f in fallas:
        print("FALLA:", f)
    for a in avisos:
        print("AVISO:", a)
    print("GUION OK" if not fallas else "GUION FALLA", f"({pid}; informe {out.relative_to(ROOT)})")
    return 0 if not fallas else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
