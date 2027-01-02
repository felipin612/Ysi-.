#!/usr/bin/env python3
"""Control de guion dinámico y divertido (orden de Felipe, correo 16/12/2026 22:11 ART).

"Guiones más dinámicos y divertidos, no solo un guion simple, corto y explicativo; que tenga entusiasmo
y que te den ganas de ver el video." Guía completa: research/r016_guiones_dinamicos.md.

Uso:
  python pipeline/guion_check.py storyboard media/<ID>/storyboard.json [media/<ID>/meta.json]
      Revisa la narración y meta.guion_vivo ANTES de subir el pedido. Escribe data/qc/<ID>_guion.json.
      Imprime GUION OK o GUION FALLA (sale 1). Los AVISOS no frenan, pero se cuentan en el informe.

Desde el 18/12 (correo de Felipe del 18/12 00:55 ART, research/r017_estrategia_viral.md) también controla los
6 principios: HOOK evaluado y optimizado (meta.gancho.evaluacion/mejora, en la 1.ª frase y corta),
RETENCIÓN e INTERRUPCIÓN DE EXPECTATIVA (meta.retencion), LOOP (meta.loop) y COMPARTIBILIDAD (meta.compartible).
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

    # 02/01/2027: el GATE (R10) corta títulos de más de 70 caracteres; avisarlo antes de filmar (S073 perdió 11 min).
    if len(meta.get("titulo") or "") > 70:
        fallas.append(f"título de {len(meta['titulo'])} caracteres (máximo 70, R10)")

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


# ---- Estrategia viral (r017, correo de Felipe 18/12/2026 00:55 ART) ----
CRITERIOS_GANCHO = ["frena", "curiosidad", "sorpresa", "necesidad"]  # 1–5 cada uno; la 5.ª pregunta es `mejora`
MIN_CANDIDATOS = 4           # elegido + 3 alternativas como mínimo
MIN_PUNTAJE_GANCHO = 16      # de 20
GANCHOS_PREDECIBLES = ["sabias que", "alguna vez te preguntaste", "te has preguntado", "hoy te cuento",
                       "te voy a contar", "dato curioso", "aqui va un dato", "seguro no sabias"]
TIPOS_COMPARTIBLE = ["dato_sorprendente", "debate", "emocion", "util", "dificil_de_creer", "identificacion"]


def revisar_estrategia(sb, meta):
    fallas, avisos, medidas = [], [], {}
    esc = [e for e in sb.get("escenas", []) if e.get("narracion")]
    if not esc:
        return ["sin narración"], avisos, medidas
    t_all = norm(" ".join(e["narracion"] for e in esc))

    def aparece(s, texto=t_all, minimo=2):
        pal = [p for p in re.findall(r"[a-z0-9ñ]+", norm(s)) if len(p) > 3]
        return not pal or sum(p in texto for p in pal) >= min(minimo, len(pal))

    # 1) HOOK
    g = meta.get("gancho") if isinstance(meta.get("gancho"), dict) else {}
    elegido = g.get("elegido", "")
    cands = [elegido] + [a for a in g.get("alternativas", []) if a]
    medidas["gancho_candidatos"] = len([c for c in cands if c])
    if len([c for c in cands if c]) < MIN_CANDIDATOS:
        fallas.append(f"HOOK: solo {len([c for c in cands if c])} ganchos candidatos (mínimo {MIN_CANDIDATOS}: elegido + 3)")
    ev = g.get("evaluacion") or []
    if not ev:
        fallas.append("HOOK: falta meta.gancho.evaluacion (puntaje 1–5 en frena/curiosidad/sorpresa/necesidad por candidato)")
    else:
        tot = {}
        for e in ev:
            try:
                tot[e.get("texto", "")] = sum(int(e.get(c, 0)) for c in CRITERIOS_GANCHO)
            except (TypeError, ValueError):
                fallas.append("HOOK: puntaje no numérico en la evaluación")
        if len(ev) < len([c for c in cands if c]):
            fallas.append("HOOK: hay candidatos sin evaluar")
        if elegido not in tot:
            fallas.append("HOOK: el gancho elegido no está en la evaluación")
        else:
            medidas["gancho_puntaje"] = tot[elegido]
            if tot[elegido] < max(tot.values()):
                fallas.append("HOOK: se eligió un gancho que no es el de mayor puntaje")
            if tot[elegido] < MIN_PUNTAJE_GANCHO:
                fallas.append(f"HOOK: el mejor gancho saca {tot[elegido]}/20 (mínimo {MIN_PUNTAJE_GANCHO}); buscar uno más fuerte")
    if not g.get("mejora"):
        fallas.append("HOOK: falta meta.gancho.mejora (5.ª pregunta: cómo se hizo todavía más impactante)")
    primera = frases(esc[0]["narracion"])[0] if frases(esc[0]["narracion"]) else ""
    np = len(primera.replace("*", "").split())
    medidas["gancho_palabras_1a_frase"] = np
    if elegido and not aparece(elegido, norm(esc[0]["narracion"])):
        fallas.append("HOOK: el gancho elegido no es lo primero que se dice (1.ª escena)")
    if np > 14:
        fallas.append(f"HOOK: la 1.ª frase tiene {np} palabras (máx. 14; el gancho va en los primeros 1–2 s)")
    elif np > 10:
        avisos.append(f"HOOK: 1.ª frase de {np} palabras; ideal ≤ 10 para que entre en 1–2 s")
    pred = [p for p in GANCHOS_PREDECIBLES if norm(primera).startswith(("¿" + p, p)) or p in norm(primera)[:40]]
    if pred:
        fallas.append(f"HOOK: arranque predecible/genérico {pred}")
    # C007 (30/12): en los Shorts la 1.ª frase AFIRMA; la pregunta pasa a la 2.ª. No rige para el estilo Roblox ni para los largos.
    es_short = str(meta.get("id") or sb.get("id") or "").startswith("S") or sb.get("formato") == "9:16"
    roblox = sb.get("estilo_visual") in ("roblox", "bloques3d")
    medidas["primera_frase"] = "pregunta" if "?" in primera or "¿" in primera else "afirma"
    if es_short and not roblox and medidas["primera_frase"] == "pregunta":
        fallas.append("HOOK: la 1.ª frase es una pregunta; en los Shorts tiene que afirmar algo concreto (C007) y la pregunta va en la 2.ª")
    if "*" not in esc[0]["narracion"]:
        avisos.append("HOOK: la 1.ª escena no marca palabra *clave* (subtítulo y golpe de zoom refuerzan el gancho)")

    # 2) RETENCIÓN y 3) INTERRUPCIÓN DE EXPECTATIVA
    r = meta.get("retencion") if isinstance(meta.get("retencion"), dict) else None
    if not r:
        fallas.append("RETENCIÓN: falta meta.retencion (estructura, preguntas_abiertas, revelaciones, dato_mas_fuerte_escena, interrupcion)")
    else:
        for k in ("estructura", "interrupcion"):
            if not r.get(k):
                fallas.append(f"RETENCIÓN: meta.retencion.{k} vacío")
        pa, rv = r.get("preguntas_abiertas") or [], r.get("revelaciones") or []
        if len(pa) < 2:
            fallas.append(f"RETENCIÓN: {len(pa)} preguntas abiertas (mínimo 2)")
        if len(rv) < 2:
            fallas.append(f"RETENCIÓN: {len(rv)} revelaciones progresivas (mínimo 2)")
        for s_ in pa + rv:
            if not aparece(s_):
                fallas.append(f"RETENCIÓN: declarado y no está en la narración: '{s_[:50]}'")
        try:
            dme = int(r.get("dato_mas_fuerte_escena"))
            medidas["dato_mas_fuerte_pos"] = round(dme / len(sb.get("escenas", [])), 2)
            if dme < len(sb.get("escenas", [])) * 0.5:
                fallas.append("INTERRUPCIÓN: el dato más fuerte se revela antes de la mitad (va después)")
        except (TypeError, ValueError):
            fallas.append("INTERRUPCIÓN: falta meta.retencion.dato_mas_fuerte_escena (número de escena, 1 = primera)")

    # 4) LOOP
    lp = meta.get("loop") if isinstance(meta.get("loop"), dict) else None
    if lp is None:
        fallas.append("LOOP: falta meta.loop ({aplica, como} o {aplica: false, motivo})")
    elif lp.get("aplica"):
        ini = set(p for p in re.findall(r"[a-z0-9ñ]+", norm(esc[0]["narracion"])) if len(p) > 3)
        fin = set(p for p in re.findall(r"[a-z0-9ñ]+", norm(esc[-1]["narracion"])) if len(p) > 3)
        medidas["loop_palabras_compartidas"] = sorted(ini & fin)
        if not lp.get("como"):
            fallas.append("LOOP: meta.loop.como vacío")
        if not (ini & fin):
            fallas.append("LOOP: declarado pero la última frase no retoma nada del principio")
    elif not lp.get("motivo"):
        fallas.append("LOOP: si no aplica, decir por qué en meta.loop.motivo")

    # 5) COMPARTIBILIDAD
    c = meta.get("compartible") if isinstance(meta.get("compartible"), dict) else None
    if not c:
        fallas.append("COMPARTIBLE: falta meta.compartible (tipo, motivo, a_quien)")
    else:
        if c.get("tipo") not in TIPOS_COMPARTIBLE:
            fallas.append(f"COMPARTIBLE: tipo debe ser uno de {TIPOS_COMPARTIBLE}")
        for k in ("motivo", "a_quien"):
            if not c.get(k):
                fallas.append(f"COMPARTIBLE: meta.compartible.{k} vacío")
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
    f2, a2, m2 = revisar_estrategia(sb, meta)
    fallas += f2
    avisos += a2
    medidas["estrategia"] = m2
    inf = {"id": pid, "fecha": NOW(), "ok": not fallas, "fallas": fallas, "avisos": avisos, "medidas": medidas,
           "guia": ["research/r016_guiones_dinamicos.md", "research/r017_estrategia_viral.md"]}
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
