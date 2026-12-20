#!/usr/bin/env python3
"""Estándar obligatorio de miniaturas/portadas (orden de Felipe, correo 10/12/2026 18:00 ART).

3 reglas: UNA SOLA IDEA · POCAS PALABRAS (2–3) · UN ELEMENTO QUE DESTACA. Sin plantilla única.
Diseño: render/src/Miniatura.jsx. Explicación y razones: research/r010_miniaturas.md.

Uso:
  python pipeline/miniatura_check.py meta media/<ID>/meta.json
      Revisa meta.miniatura ANTES de producir (lo corre el Guionista/Director al escribir el meta). Sale 1 si hay FAIL.
  python pipeline/miniatura_check.py imagen <ID> <png_16x9_o_portada> [media/<ID>/meta.json]
      Simula la vista en un celular (feed y búsqueda de YouTube), mide contraste/fondo/tamaño de letra y escribe
      data/qc/<ID>_miniatura.json + out/<ID>_mini_movil.jpg. Lo corre produce.py después de dibujar la miniatura.
GATE: R13 (pipeline/gate.py) usa revisar_meta() y, si existe, el informe de imagen.
"""
import json, pathlib, re, sys, unicodedata, datetime

ROOT = pathlib.Path(__file__).resolve().parents[1]
NOW = lambda: datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).isoformat(timespec="seconds")

COMPOSICIONES = ["heroe", "personaje", "numero", "versus", "flecha", "zoom", "titular", "centro", "reaccion", "diagonal", "archivo"]
# 19/12 (correo de Felipe "MINIATURAS": el feed de YouTube se ve repetitivo, riesgo para la monetización): composiciones nuevas sin
# "texto a un lado + persona al otro". Copia de CAJA en render/src/Miniatura.jsx: ancho del titular (fracción) y tope de letra.
CAJA_TEXTO = {"versus": (0.9, 230), "titular": (0.92, 300), "reaccion": (0.92, 250), "centro": (0.86, 210), "diagonal": (0.66, 210), "archivo": (0.46, 220)}
# Composiciones con el esquema clásico "texto a un lado, protagonista/personaje al otro".
CLASICAS = {"heroe", "personaje", "flecha", "zoom", "numero"}
PALETAS = ["espacio", "historia", "dinero", "naturaleza", "cuerpo", "tecnologia", "argentina", "misterio", "alerta", "sol"]
# Copia de PAL_DE en render/src/Miniatura.jsx (paleta automática según el protagonista). Si se cambia uno, cambiar el otro.
PAL_DE = {
    "espacio": ["planeta", "estrella", "luna", "cohete", "telescopio", "sol"],
    "historia": ["escudo", "espada", "casco", "corona", "castillo", "piramide", "pergamino", "mapa_antiguo", "columna", "canon", "barco", "bandera"],
    "dinero": ["dinero", "moneda", "billetes", "bolsa_dinero", "banco", "calculadora", "alcancia", "tarjeta", "precio", "grafico", "sube", "baja"],
    "naturaleza": ["arbol", "gota", "pulpo", "pez", "tiburon", "medusa", "langosta", "cangrejo", "caracol", "almeja", "flamenco", "pajaro", "gato", "perro", "dinosaurio", "volcan", "nube", "hielo"],
    "cuerpo": ["corazon", "cerebro", "ojo", "adn", "bacteria", "pildora", "zzz", "cama"],
    "tecnologia": ["telefono", "bombilla", "rayo", "atomo", "molecula", "microscopio", "iman", "ciencia", "avion", "fabrica", "termometro"],
    "argentina": ["mate", "termo", "yerba", "parrilla", "bife", "chorizo", "empanada", "alfajor", "bandera_arg", "mapa_arg", "sol_mayo", "pelota"],
    "misterio": ["pregunta", "lupa", "huella", "llave", "reloj_arena", "vela", "rata_topo"],
    "alerta": ["fuego", "alerta", "exclamacion", "cruz"],
}
VACIAS = set("el la los las un una unos unas de del al a en y o que por para con sin se su sus tu tus mi es lo le ya no si".split())


def iconos_validos():
    names = set()
    for f, pat in (("render/src/Iconos.jsx", r"^  ([a-z_]+): \("), ("render/src/Ilustraciones.jsx", r"^  ([a-z_]+):")):
        p = ROOT / f
        if p.exists():
            names |= set(re.findall(pat, p.read_text(), re.M))
    return names


def norm(s):
    s = unicodedata.normalize("NFD", str(s).lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ%°\- ]+", " ", s.replace("*", "")).split()


def palabras(texto):
    return [w for w in re.sub(r"[¿?¡!.,:;*\"'()]", " ", str(texto)).split() if w.strip("-–")]


def composicion(m):
    return m.get("composicion") or ("numero" if m.get("numero") else "versus" if m.get("objeto_b") else
                                    "personaje" if m.get("pose") and not (m.get("protagonista") or m.get("objeto_grande")) else "heroe")


def paleta(m):
    if m.get("paleta") in PALETAS:
        return m["paleta"]
    p = m.get("protagonista") or m.get("objeto_grande")
    for k, l in PAL_DE.items():
        if p in l:
            return k
    return PALETAS[sum(ord(c) for c in str(m.get("texto", ""))) % 10]


def firma(m):
    return (composicion(m), paleta(m), m.get("pose") or "-")


def anteriores(pieza, n=4):
    """Miniaturas de las n piezas anteriores del mismo tipo (L o S), para exigir variedad."""
    pre, num = pieza[0], int(re.sub(r"\D", "", pieza) or 0)
    out = []
    for p in sorted((ROOT / "media").glob(f"{pre}[0-9]*/meta.json"), key=lambda x: int(re.sub(r"\D", "", x.parent.name) or 0), reverse=True):
        k = int(re.sub(r"\D", "", p.parent.name) or 0)
        if k >= num:
            continue
        try:
            mm = json.loads(p.read_text()).get("miniatura")
        except Exception:
            mm = None
        if mm and mm.get("composicion"):  # solo cuentan las hechas con el estándar nuevo
            out.append((p.parent.name, mm))
        if len(out) >= n:
            break
    return out


def revisar_meta(meta, pieza=None):
    """Devuelve lista de (nivel, regla, detalle). nivel: FAIL | aviso | ok."""
    r = []
    add = lambda nivel, regla, det: r.append((nivel, regla, det))
    m = meta.get("miniatura")
    pieza = pieza or meta.get("id", "")
    if not m:
        add("FAIL", "existe", "meta.miniatura falta (obligatoria desde 03/12)")
        return r
    # Paso 1–3: idea elegida tras analizar el guion completo.
    idea = str(m.get("idea", "")).strip()
    add("FAIL" if len(idea) < 8 else "ok", "idea", f"idea: '{idea[:90]}'" if idea else "falta miniatura.idea (la idea más llamativa del video, en una frase)")
    # Regla 2: pocas palabras.
    w = palabras(m.get("texto", ""))
    n = len(w)
    add("FAIL" if n == 0 or n > 4 else ("aviso" if n in (1, 4) else "ok"), "palabras", f"{n} palabras en '{m.get('texto', '')}' (ideal 2–3, máximo 4)")
    if m.get("etiqueta"):
        et = palabras(m["etiqueta"])
        add("aviso" if len(et) > 2 or len(str(m["etiqueta"])) > 14 else "ok", "etiqueta", f"etiqueta '{m['etiqueta']}' (≤ 2 palabras, ≤ 14 caracteres)")
    if "*" not in str(m.get("texto", "")):
        add("aviso", "acento", "el texto no marca ninguna *palabra* de acento (color estratégico)")
    # El texto complementa el título, no lo repite.
    titulo = meta.get("titulo", "")
    tn, ti = " ".join(norm(m.get("texto", ""))), " ".join(norm(titulo))
    claves = [x for x in norm(m.get("texto", "")) if x not in VACIAS]
    rep = [x for x in claves if x in norm(titulo)]
    if tn and tn in ti and n >= 2:
        add("FAIL", "no_repite_titulo", f"el texto '{m.get('texto')}' está copiado del título")
    else:
        add("aviso" if claves and len(rep) == len(claves) and len(claves) >= 2 else "ok", "no_repite_titulo",
            f"palabras clave repetidas del título: {rep}")
    # Regla 1 y 3: un protagonista claro, grande, conocido.
    comp = composicion(m)
    add("FAIL" if m.get("composicion") and comp not in COMPOSICIONES else "ok", "composicion", f"{comp} (válidas: {', '.join(COMPOSICIONES)})")
    validos = iconos_validos()
    prota = m.get("protagonista") or m.get("objeto_grande")
    if comp == "numero":
        add("FAIL" if not str(m.get("numero", "")).strip() else "ok", "protagonista", f"número '{m.get('numero')}'")
    elif comp == "personaje":
        add("FAIL" if not m.get("pose") else "ok", "protagonista", f"personaje con pose '{m.get('pose')}'")
    else:
        add("FAIL" if not prota else "ok", "protagonista", f"protagonista '{prota}'")
    for k in ("protagonista", "objeto_grande", "objeto_b"):
        if m.get(k) and validos and m[k] not in validos:
            add("FAIL", "icono_existe", f"{k} '{m[k]}' no es un dibujo de la biblioteca (Iconos.jsx / Ilustraciones.jsx)")
    if comp == "versus" and not m.get("objeto_b"):
        add("FAIL", "versus", "composición versus sin objeto_b")
    if m.get("objeto_b") and comp != "versus":
        add("aviso", "una_idea", "objeto_b solo se dibuja en versus: sobra")
    if m.get("iconos"):
        add("aviso", "una_idea", f"iconos {m['iconos']} no se dibujan en la miniatura nueva (una sola idea): sacarlos")
    if m.get("paleta") and m["paleta"] not in PALETAS:
        add("FAIL", "paleta", f"paleta '{m['paleta']}' no existe ({', '.join(PALETAS)})")
    # Sin plantilla: no repetir la misma combinación de diseño de las piezas anteriores.
    if pieza and m.get("composicion"):
        prev = anteriores(pieza)
        mia = firma(m)
        igual = [i for i, mm in prev[:3] if firma(mm) == mia]
        add("FAIL" if igual else "ok", "variedad", f"diseño {mia} igual al de {igual}" if igual else f"diseño {mia} distinto de las 3 anteriores")
        # 19/12 (Felipe): nada de feed repetitivo. La composición no puede repetir la de las 2 piezas anteriores, la paleta no puede
        # repetir la de la anterior y como máximo 2 de cada 4 usan el esquema clásico texto a un lado + protagonista al otro.
        rep_comp = [i for i, mm in prev[:2] if composicion(mm) == comp]
        add("FAIL" if rep_comp else "ok", "variedad_composicion",
            f"composición '{comp}' repetida de {rep_comp}: elegir otra" if rep_comp else f"composición '{comp}' distinta de las 2 anteriores")
        if prev and paleta(prev[0][1]) == paleta(m):
            add("FAIL", "variedad_paleta", f"paleta '{paleta(m)}' igual a la de {prev[0][0]}")
        clasicas = [i for i, mm in prev[:3] if composicion(mm) in CLASICAS] + ([pieza] if comp in CLASICAS else [])
        # 20/12: solo falla si la pieza nueva también usa el esquema clásico. Si las 3 anteriores ya eran clásicas (hechas antes
        # de la orden del 19/12), una composición nueva no clásica es justamente la corrección y no puede fallar por ellas.
        if len(clasicas) > 2 and comp in CLASICAS:
            add("FAIL", "variedad_esquema", f"{len(clasicas)} de 4 con el esquema texto a un lado + protagonista al otro ({clasicas}): usar titular, centro, reaccion, diagonal, archivo o versus")
    return r


def imprimir(res):
    for nivel, regla, det in res:
        print(f"{'FAIL' if nivel == 'FAIL' else 'aviso' if nivel == 'aviso' else 'OK  '} {regla}: {det}")


def cmd_meta(path):
    p = pathlib.Path(path)
    meta = json.loads(p.read_text())
    if meta.get("demo"):
        print("demo: no se revisa"); return 0
    res = revisar_meta(meta, meta.get("id") or p.parent.name)
    imprimir(res)
    bad = any(n == "FAIL" for n, _, _ in res)
    print("MINIATURA FAIL" if bad else "MINIATURA OK")
    return 1 if bad else 0


def cmd_imagen(pieza, png, meta_path=None):
    """Vista en celular + medidas. YouTube en el celular: feed a ancho completo (~360 px) y búsqueda/relacionados (~168 px)."""
    from PIL import Image, ImageDraw, ImageFilter, ImageStat, ImageFont
    meta = json.loads(pathlib.Path(meta_path or ROOT / f"media/{pieza}/meta.json").read_text())
    img = Image.open(png).convert("RGB")
    W, H = img.size
    small = img.resize((168, round(168 * H / W)), Image.LANCZOS)
    g = small.convert("L")
    contraste = ImageStat.Stat(g).stddev[0] / 255
    # Fondo simple: densidad de bordes de la imagen chica (sin el texto no se puede separar; sirve de alarma de saturación).
    bordes = ImageStat.Stat(g.filter(ImageFilter.FIND_EDGES)).mean[0] / 255
    # Letra: alto de mayúscula estimado a 168 px de ancho (mismo cálculo que tamTexto() de Miniatura.jsx).
    m = meta.get("miniatura") or {}
    vertical = H > W
    plain = str(m.get("texto", "")).replace("*", "").upper()
    ws = plain.split() or [""]
    per = max(max(len(x) for x in ws), -(-len(plain) // max(1, min(3, len(ws)))))
    canvasW = 1080 if vertical else 1920
    caja = CAJA_TEXTO.get(composicion(m), (0.48, 230))
    boxW = canvasW * (0.9 if vertical else caja[0])
    fs = min(210 if vertical else caja[1], boxW / (max(per, 1) * 0.68))
    cap = fs * 0.72 * (168 / canvasW)
    medidas = {"contraste": round(contraste, 3), "bordes": round(bordes, 3), "alto_letra_168px": round(cap, 1)}
    res = revisar_meta(meta, pieza)
    res.append(("FAIL" if contraste < 0.12 else "aviso" if contraste < 0.17 else "ok", "contraste", f"desvío de luminancia a 168 px = {contraste:.3f} (mín 0,12; ideal ≥ 0,17)"))
    res.append(("aviso" if bordes > 0.16 else "ok", "fondo_simple", f"densidad de bordes a 168 px = {bordes:.3f} (≤ 0,16)"))
    res.append(("FAIL" if cap < 6 else "aviso" if cap < 8 else "ok", "legible_celular", f"alto de letra a 168 px ≈ {cap:.1f} px (mín 6, ideal ≥ 8)"))
    # Maqueta de celular para revisar a ojo (paso 6 del pedido de Felipe).
    phone = Image.new("RGB", (390, 620), (15, 15, 15))
    d = ImageDraw.Draw(phone)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
        font2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
    except Exception:
        font = font2 = ImageFont.load_default()
    feed = img.resize((390, round(390 * H / W)), Image.LANCZOS) if not vertical else img.resize((220, round(220 * H / W)), Image.LANCZOS)
    if vertical:
        phone.paste(feed, (10, 10)); y = 10 + feed.size[1] + 8
        phone.paste(img.resize((120, round(120 * H / W)), Image.LANCZOS), (250, 10))
        d.text((250, 10 + round(120 * H / W) + 6), "Shorts (fila)", fill=(170, 170, 170), font=font2)
    else:
        phone.paste(feed, (0, 0)); y = feed.size[1] + 8
    titulo = meta.get("titulo", "")
    d.text((12, y), titulo[:44], fill=(240, 240, 240), font=font); d.text((12, y + 18), titulo[44:88], fill=(240, 240, 240), font=font)
    d.text((12, y + 38), "¿Y SI...? · 1,2 k vistas · hace 2 h", fill=(160, 160, 160), font=font2)
    y += 70
    for k in range(2):
        th = img.resize((168, round(168 * H / W)), Image.LANCZOS) if not vertical else img.resize((80, round(80 * H / W)), Image.LANCZOS)
        if vertical:
            th = th.crop((0, 0, 80, min(th.size[1], 140)))
        phone.paste(th, (8, y))
        d.text((8 + th.size[0] + 10, y + 4), (titulo[:26] if k == 0 else "Otro video del feed"), fill=(235, 235, 235), font=font2)
        d.text((8 + th.size[0] + 10, y + 22), titulo[26:52] if k == 0 else "", fill=(235, 235, 235), font=font2)
        if k == 1:
            d.rectangle((8, y, 8 + th.size[0], y + th.size[1]), fill=(60, 60, 60))
        y += th.size[1] + 12
        if y > 560:
            break
    (ROOT / "out").mkdir(exist_ok=True)
    movil = ROOT / f"out/{pieza}_mini_movil.jpg"
    phone.save(movil, quality=90)
    aprobada = not any(n == "FAIL" for n, _, _ in res)
    out = ROOT / f"data/qc/{pieza}_miniatura.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    rec = {"id": pieza, "fecha": NOW(), "imagen": str(png), "vista_movil": str(movil), "aprobada": aprobada, "medidas": medidas,
           "diseno": dict(zip(("composicion", "paleta", "pose"), firma(m))),
           "reglas": [{"nivel": n, "regla": rg, "detalle": dt} for n, rg, dt in res]}
    hist = json.loads(out.read_text()) if out.exists() else []
    hist.append(rec)
    out.write_text(json.dumps(hist, ensure_ascii=False, indent=1))
    imprimir(res)
    print("MINIATURA OK" if aprobada else "MINIATURA FAIL", movil)
    return 0 if aprobada else 1


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        print(__doc__); sys.exit(2)
    sys.exit(cmd_meta(a[1]) if a[0] == "meta" else cmd_imagen(*a[1:4]))
