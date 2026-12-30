#!/usr/bin/env python3
"""Prepara los MP4 que van adjuntos en el informe (C006, orden de Felipe 26/12).

Uso, desde la raíz del repo: python data/ceo/datos/adjunto_informe.py S067 S068
Baja cada MP4 del release a .adjuntos/ (excluida de git), hace SIEMPRE una copia liviana de 720p
(el 30/12 el archivo original de 16 MB no se pudo adjuntar; el 29/12 la copia de 2,6 MB sí), respeta
el tope total e imprime la lista `attachments` para la herramienta de envío de Gmail. No envía nada.
La calidad completa va por enlace. Los largos (L###) van solo con enlace.
"""
import hashlib, json, pathlib, subprocess, sys

RAIZ = pathlib.Path(__file__).resolve().parents[3]
TOPE = 10 * 1024 * 1024
carpeta = RAIZ / ".adjuntos"
carpeta.mkdir(exist_ok=True)
excluir = RAIZ / ".git/info/exclude"
if ".adjuntos/" not in (excluir.read_text() if excluir.exists() else ""):
    excluir.parent.mkdir(exist_ok=True)
    with excluir.open("a") as f:
        f.write("\n.adjuntos/\n")
usado, lista = 0, []
for pid in sys.argv[1:]:
    if pid.startswith("L"):
        print(f"{pid}: es un largo, va solo con enlace", file=sys.stderr)
        continue
    original, destino = carpeta / f"{pid}.mp4", carpeta / f"{pid}_liviano.mp4"
    url = f"https://github.com/felipin612/Ysi-./releases/download/p-{pid}/{pid}.mp4"
    if subprocess.run(["curl", "-sfL", "-o", str(original), url]).returncode or not original.exists():
        print(f"{pid}: no se pudo bajar, va solo con enlace", file=sys.stderr)
        continue
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(original), "-vf", "scale=720:-2", "-c:v", "libx264",
                        "-crf", "30", "-preset", "medium", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", str(destino)])
    if r.returncode or not destino.exists():
        print(f"{pid}: ffmpeg no pudo hacer la copia liviana, va solo con enlace", file=sys.stderr)
        continue
    peso = destino.stat().st_size
    if usado + peso > TOPE:
        print(f"{pid}: {peso / 1048576:.1f} MB no entra, va solo con enlace", file=sys.stderr)
        continue
    usado += peso
    h = hashlib.sha256(destino.read_bytes()).hexdigest()
    lista.append({"filename": destino.name, "mimeType": "video/mp4", "content": f"sha256:{h}:{destino}"})
print(json.dumps(lista, ensure_ascii=False, indent=1))
print(f"adjuntos: {len(lista)}, {usado / 1048576:.1f} MB de {TOPE // 1048576}", file=sys.stderr)
