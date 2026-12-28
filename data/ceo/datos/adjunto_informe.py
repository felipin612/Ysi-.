#!/usr/bin/env python3
"""Prepara los MP4 que van adjuntos en el informe (C006, orden de Felipe 26/12).

Uso, desde la raíz del repo: python data/ceo/datos/adjunto_informe.py S063 S064
Baja cada MP4 del release a .adjuntos/ (excluida de git), respeta 17 MB en total e imprime
la lista `attachments` lista para la herramienta de envío de Gmail. No envía nada.
"""
import hashlib, json, pathlib, subprocess, sys

RAIZ = pathlib.Path(__file__).resolve().parents[3]
TOPE = 17 * 1024 * 1024
carpeta = RAIZ / ".adjuntos"
carpeta.mkdir(exist_ok=True)
excluir = RAIZ / ".git/info/exclude"
if ".adjuntos/" not in (excluir.read_text() if excluir.exists() else ""):
    excluir.parent.mkdir(exist_ok=True)
    with excluir.open("a") as f:
        f.write("\n.adjuntos/\n")
usado, lista = 0, []
for pid in sys.argv[1:]:
    destino = carpeta / f"{pid}.mp4"
    url = f"https://github.com/felipin612/Ysi-./releases/download/p-{pid}/{pid}.mp4"
    r = subprocess.run(["curl", "-sfL", "-o", str(destino), url])
    if r.returncode or not destino.exists():
        print(f"{pid}: no se pudo bajar, va solo con enlace", file=sys.stderr)
        continue
    peso = destino.stat().st_size
    if usado + peso > TOPE:
        print(f"{pid}: {peso / 1048576:.1f} MB no entra, va solo con enlace", file=sys.stderr)
        continue
    usado += peso
    h = hashlib.sha256(destino.read_bytes()).hexdigest()
    lista.append({"filename": destino.name, "mimeType": "video/mp4", "content": f"sha256:{h}:{destino}"})
print(json.dumps(lista, ensure_ascii=False, indent=1))
print(f"adjuntos: {len(lista)}, {usado / 1048576:.1f} MB de 17", file=sys.stderr)
