#!/usr/bin/env python3
"""Lee del registro de ESTA sesión las filas que Windsor devolvió en el chat (orden C003, 26/12/2026).

Uso: python data/ceo/datos/filas_windsor.py <carpeta de salida FUERA del repo>
Escribe yt.json, tt.json, ig.json y pub.json (contador público), según las consultas que se hayan hecho.
Si una consulta se repitió, queda la última. El registro de la sesión nunca se copia al repo.
"""
import glob, json, os, pathlib, re, sys


def textos(o):
    if isinstance(o, str):
        yield o
    elif isinstance(o, (dict, list)):
        for v in (o.values() if isinstance(o, dict) else o):
            yield from textos(v)


def tipo(fila):
    if "media_id" in fila: return "ig"
    if "video_id" in fila: return "tt"
    if "video" in fila and "engaged_views" in fila: return "yt"
    if "video" in fila and "video_view_count" in fila: return "pub"


salida = pathlib.Path(sys.argv[1]); salida.mkdir(parents=True, exist_ok=True)
registros = glob.glob(os.path.expanduser("~/.claude/projects/*/*.jsonl"))
if not registros:
    sys.exit("ERROR: no se encontró el registro de la sesión")
hallado = {}
for linea in open(max(registros, key=os.path.getmtime)):
    try:
        o = json.loads(linea)
    except ValueError:
        continue
    for s in textos(o):
        for m in re.finditer(r'<result>\s*(\{"status":"done".*?\})\s*</result>', s, re.S):
            try:
                d = json.loads(m[1])
            except ValueError:
                continue
            n = tipo(d["data"][0]) if d.get("data") else None
            if n:
                hallado[n] = d
for n, d in hallado.items():
    (salida / f"{n}.json").write_text(json.dumps(d, ensure_ascii=False))
    print(n, len(d["data"]), "filas")
faltan = {"yt", "tt", "ig"} - set(hallado)
if faltan:
    sys.exit("ERROR: faltan " + ", ".join(sorted(faltan)))
