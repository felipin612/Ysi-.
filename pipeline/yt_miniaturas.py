#!/usr/bin/env python3
"""Pone la miniatura personalizada en los videos LARGOS de YouTube (orden de Felipe 03/12, correo "portadas").

Ni Buffer ni Windsor permiten subir miniaturas a YouTube; la única vía gratis es la API de YouTube (thumbnails.set)
con un permiso OAuth del dueño del canal. Corre en GitHub Actions (workflow miniaturas_youtube.yml) y usa 3 secretos
del repo (nunca se escriben en el código): YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN.

Para cada data/posts/<ID>__youtube.json con video_id y sin "miniatura_puesta": descarga <ID>_mini.jpg del release
p-<ID>, la sube con thumbnails.set y anota "miniatura_puesta" (con pipeline/posts.py update).
Uso: python pipeline/yt_miniaturas.py [ID ...]
"""
import json, os, pathlib, subprocess, sys, urllib.parse, urllib.request, urllib.error

ROOT = pathlib.Path(__file__).resolve().parents[1]
REPO = os.environ.get("GITHUB_REPOSITORY", "felipin612/Ysi-.")


def token():
    ids = [os.environ.get(k) for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN")]
    if not all(ids):
        return None
    body = urllib.parse.urlencode({"client_id": ids[0], "client_secret": ids[1], "refresh_token": ids[2], "grant_type": "refresh_token"}).encode()
    with urllib.request.urlopen("https://oauth2.googleapis.com/token", body, timeout=30) as r:
        return json.load(r)["access_token"]


def event(nivel, que, sol):
    subprocess.run([sys.executable, "pipeline/state.py", "event", nivel, "miniaturas", que, sol], cwd=ROOT)


def main(only):
    tk = token()
    if not tk:
        event("aviso", "Miniaturas de YouTube sin configurar: faltan los secretos YT_CLIENT_ID/YT_CLIENT_SECRET/YT_REFRESH_TOKEN",
              "Paso único de Felipe descrito en research/r004_portadas.md")
        print("sin credenciales"); return 0
    hechos = 0
    for f in sorted((ROOT / "data/posts").glob("*__youtube.json")):
        d = json.loads(f.read_text())
        if (only and d["id"] not in only) or d.get("formato") != "16:9" or not d.get("video_id") or d.get("miniatura_puesta"):
            continue
        jpg = ROOT / f"out/{d['id']}_mini.jpg"
        jpg.parent.mkdir(exist_ok=True)
        r = subprocess.run(["gh", "release", "download", f"p-{d['id']}", "-p", jpg.name, "-D", str(jpg.parent), "--clobber", "-R", REPO], cwd=ROOT)
        if r.returncode or not jpg.exists():
            event("error", f"No encontré {jpg.name} en el release p-{d['id']}", "Revisar la producción de la pieza"); continue
        req = urllib.request.Request(f"https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={d['video_id']}",
                                     data=jpg.read_bytes(), method="POST", headers={"Authorization": f"Bearer {tk}", "Content-Type": "image/jpeg"})
        try:
            urllib.request.urlopen(req, timeout=60).read()
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:300]
            event("error", f"YouTube rechazó la miniatura de {d['id']} ({e.code}): {msg}",
                  "Si dice que el canal no puede usar miniaturas personalizadas, falta verificar el canal (youtube.com/verify)")
            continue
        subprocess.run([sys.executable, "pipeline/posts.py", "update", d["id"], "youtube", "miniatura_puesta", "si"], cwd=ROOT)
        event("info", f"Miniatura personalizada puesta en YouTube: {d['id']} ({d['video_id']})", "")
        hechos += 1
    print("miniaturas puestas:", hechos)
    return 0


if __name__ == "__main__":
    sys.exit(main(set(sys.argv[1:])))
