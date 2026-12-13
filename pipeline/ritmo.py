#!/usr/bin/env python3
"""Ritmo de edición (orden de Felipe 12/12 20:56 ART: "ritmo x1000 más rápido", cambio visual cada 2–3 s,
zooms dinámicos, textos que siguen la narración, SFX sincronizados, gancho visual fuerte en los primeros 3 s).

Calcula, a partir de los tiempos reales de cada palabra (Whisper, `palabras`), los "acentos" de cada escena y
los guarda en el storyboard. Es la ÚNICA fuente de tiempos: `render/src/Video.jsx` los usa para la cámara
(golpes de zoom, cambios de encuadre, impacto del gancho) y `pipeline/capa_sfx.py` para los efectos de sonido,
así imagen y sonido caen en el mismo cuadro.

  escena["acentos"] = [{"f": cuadro_en_la_escena, "tipo": "impacto"|"golpe"|"encuadre", "w": "palabra"?}]
  sticker["a"]      = cuadro de aparición del sticker (misma lógica que CapaStickers; Video.jsx lo respeta)

Tipos:
- impacto: escena 1 (gancho), cuadro 0: entrada con zoom de 1,3 a 1 y sacudida. SFX: golpe grave corto.
- golpe: palabra clave (marcada *así* en la narración, o magnitudes: millones, mil, récord...). Punch-in a ~112 %
  y la palabra resaltada en el subtítulo. SFX: ding suave. Máx. 2 por escena, separados ≥ 1,2 s.
- encuadre: si pasan más de `hueco` s sin cambio (2,4 s en Shorts, 3 s en largos), la cámara cambia de encuadre
  (zoom/desplazamiento) en el comienzo de la palabra más cercana. Sin sonido (no saturar).

Uso: python pipeline/ritmo.py media/<ID>/storyboard.json [--seco]
Se apaga con "ritmo": false en el storyboard (vuelve la cámara de antes).
"""
import json, re, sys, unicodedata

FPS = 30
MAGNITUDES = {"millones", "millon", "billones", "mil", "miles", "record", "doble", "triple", "mitad", "nunca", "jamas",
              "prohibido", "prohibida", "secreto", "mentira", "falso", "mito", "unico", "unica", "imposible", "peor", "mejor"}


def norm(w):
    w = unicodedata.normalize("NFD", str(w or "").lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", w)


def claves(narr):
    """Palabras marcadas *así* en la narración (normalizadas)."""
    out = set()
    for grupo in re.findall(r"\*([^*]+)\*", narr or ""):
        out.update(norm(x) for x in grupo.split() if norm(x))
    return out


def frames(s):
    return max(15, round((s.get("dur") or 4) * FPS))


def stickers_a(s, i, lead, d, vertical):
    """Replica el momento de aparición de CapaStickers (Ilustraciones.jsx) y lo deja fijo en "a"."""
    lst = [x if isinstance(x, dict) else {"n": x} for x in (s.get("stickers") or []) if x]
    if not lst:
        return []
    if vertical:
        nslots = 2
    elif s.get("tipo") == "dialogo":
        nslots = 1
    else:
        nslots = 2 if s.get("tipo") in ("personaje", "escenario") else 3
    if s.get("iconos"):
        nslots -= 1
    maxn = max(0, min(2 if vertical else 3, nslots))
    ws = [(norm(p["w"]), lead + round(p["t0"] * FPS)) for p in s.get("palabras") or []]
    habla = max(FPS, d - lead - 12)
    n = min(maxn, len(lst))
    for k, st in enumerate(lst[:n]):
        a = None
        if st.get("en") and ws:
            key = norm(st["en"])
            hit = next((x for x in ws if x[0] == key), None)
            if not hit and len(key) >= 4:
                pre = key[: max(4, len(key) - 2)]
                hit = next((x for x in ws if x[0].startswith(pre)), None)
            if hit:
                a = hit[1] - 3
        if a is None and st.get("t") is not None:
            a = lead + round(st["t"] * FPS)
        if a is None:
            a = lead + 6 + round(habla * 0.55 * k / max(1, (n - 1) or 1))
        st["a"] = int(max(6, min(a, d - 24)))
    s["stickers"] = lst
    return [st["a"] for st in lst[:n]]


def acentos(s, i, lead, d, vertical):
    pal = s.get("palabras") or []
    # Claves: *marcadas* en la narración y también las *marcadas* en el texto de pantalla (texto, lineas) si la voz las dice.
    ks = claves(s.get("narracion")) | claves(" ".join([str(s.get("texto") or "")] + [str(x) for x in s.get("lineas") or []]))
    ev = []
    if i == 0:
        ev.append({"f": 0, "tipo": "impacto"})
    ultimo = 0
    golpes = 0
    for p in pal:
        w = norm(p["w"])
        f = lead + round(p["t0"] * FPS)
        es_clave = w in ks or w in MAGNITUDES or re.search(r"\d", p["w"] or "")
        if es_clave and golpes < 2 and f - ultimo >= 36 and f < d - 10 and (i > 0 or f >= 12):
            ev.append({"f": f, "tipo": "golpe", "w": p["w"].strip(".,;:!?¿¡*")})
            golpes += 1
            ultimo = f
    # Relleno: un cambio de encuadre si pasan más de `hueco` segundos sin nada (el corte de escena cuenta como cambio).
    hueco = round((2.4 if vertical else 3.0) * FPS)
    inicios = sorted({lead + round(p["t0"] * FPS) for p in pal}) or list(range(hueco, d, hueco))
    marcas = sorted([0] + [e["f"] for e in ev])
    extra = []
    t = 0
    while True:
        prox = next((m for m in marcas if m > t), d)
        if prox - t <= hueco:
            if prox >= d:
                break
            t = prox
            continue
        objetivo = t + hueco * 0.8
        cand = [x for x in inicios if t + 30 <= x <= min(t + hueco, d - 18)]
        if not cand:
            if t + hueco >= d - 18:
                break
            cand = [round(objetivo)]
        f = min(cand, key=lambda x: abs(x - objetivo))
        extra.append({"f": int(f), "tipo": "encuadre"})
        t = f
    ev = sorted(ev + extra, key=lambda e: e["f"])
    return ev


def procesar(sb):
    if sb.get("ritmo") is False:
        return {"ritmo": "apagado"}
    vertical = sb.get("formato") == "9:16"
    lead = round(sb.get("respiro", 0.15) * FPS)
    tot = {"impacto": 0, "golpe": 0, "encuadre": 0, "stickers": 0}
    for i, s in enumerate(sb["escenas"]):
        d = frames(s)
        s["acentos"] = acentos(s, i, lead, d, vertical)
        tot["stickers"] += len(stickers_a(s, i, lead, d, vertical))
        for e in s["acentos"]:
            tot[e["tipo"]] += 1
    seg = sum(frames(s) for s in sb["escenas"]) / FPS
    cambios = len(sb["escenas"]) + tot["golpe"] + tot["encuadre"] + tot["impacto"]
    tot["segundos_por_cambio"] = round(seg / max(1, cambios), 2)
    return tot


if __name__ == "__main__":
    p = sys.argv[1]
    sb = json.load(open(p))
    r = procesar(sb)
    print(f"[ritmo] {sb.get('id')}: {json.dumps(r, ensure_ascii=False)}")
    if "--seco" not in sys.argv:
        json.dump(sb, open(p, "w"), ensure_ascii=False, indent=1)
