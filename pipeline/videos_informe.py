#!/usr/bin/env python3
"""Sección 'Videos producidos' del informe diario (orden de Felipe 26/12, C006 A).

Uso: python pipeline/videos_informe.py <desde ISO, p. ej. 2026-12-26T20:00:00-03:00> [ID extra ...]
Lista los pedidos listos desde esa hora (la última versión de cada pieza), comprueba cada MP4 con una descarga parcial (206)
y propone qué adjuntar sin pasar de 17 MB.
"""
import datetime, json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
TOPE = 17 * 1024 * 1024
desde = datetime.datetime.fromisoformat(sys.argv[1]); extra = set(sys.argv[2:])
piezas = {}
for f in sorted((ROOT / "jobs/produce").glob("P*.json")):
    d = json.loads(f.read_text())
    if d.get("estado") != "listo" or not d.get("fin"):
        continue
    fin = datetime.datetime.fromisoformat(d["fin"])
    for pid, r in (d.get("resultados") or {}).items():
        if fin >= desde or pid in extra:
            piezas[pid] = (fin, r)
usado = 0
for pid, (fin, r) in sorted(piezas.items(), key=lambda x: x[1][0], reverse=True):
    m = json.loads((ROOT / f"media/{pid}/meta.json").read_text()); sb = json.loads((ROOT / f"media/{pid}/storyboard.json").read_text())
    o = subprocess.run(["curl", "-sL", "-r", "0-99", "-o", "/dev/null", "-D", "-", "-w", "HTTP=%{http_code}", r["archivo"]], capture_output=True, text=True).stdout
    ok = o.rstrip().endswith("HTTP=206")
    peso = next((int(l.split("/")[-1]) for l in reversed(o.splitlines()) if l.lower().startswith("content-range")), 0)
    estilo = "bloques 3D" if sb.get("estilo_visual") == "bloques3d" else "pueblo 2D" if sb.get("estilo_visual") == "roblox" else "motor 2D cine" if r.get("motor") == "motor2d" else "Remotion"
    adj = ok and sb.get("formato") == "9:16" and peso and usado + peso <= TOPE
    usado += peso if adj else 0
    posts = [json.loads(p.read_text()) for p in (ROOT / "data/posts").glob(f"{pid}__*.json")]
    sale = "; ".join(f"{p['plataforma']} {p.get('programado', '')[:16]} ({p.get('estado')})" for p in posts) or "sin fecha"
    print(f"- {pid} | {m['titulo']} | {estilo} | {r['duracion']:.0f} s | {peso / 1048576:.1f} MB | enlace {'OK (206)' if ok else 'NO RESPONDE'} | {'ADJUNTAR' if adj else 'solo enlace'}\n  {r['archivo']}\n  {sale}")
print(f"adjuntos: {usado / 1048576:.1f} MB de 17")
