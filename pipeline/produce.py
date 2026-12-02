#!/usr/bin/env python3
"""Orquestador de producción (corre en GitHub Actions).

Pedido jobs/produce/<ID>.json: {"id": "L001", "piezas": ["L001", "S001", "S002"], "estado": "pendiente", "intentos": 0}
Cada pieza vive en media/<pieza>/ con storyboard.json (lo escribe el Guionista) y meta.json (título, descripción, etc.).
Pasos por pieza: voz -> duraciones -> render -> miniatura -> control de calidad -> release p-<pieza>.
Límite de reintentos: 2 por pedido (regla de automatizaciones). Nunca publica: solo deja el video listo.
"""
import json, os, pathlib, subprocess, sys, time, traceback, datetime

ROOT = pathlib.Path(__file__).resolve().parents[1]
REPO = os.environ.get("GITHUB_REPOSITORY", "felipin612/ysi-.")
now = lambda: datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).isoformat(timespec="seconds")
MAX_INTENTOS = 2


def run(*cmd, cwd=ROOT, check=True):
    print("$", " ".join(cmd), flush=True)
    return subprocess.run(cmd, cwd=cwd, check=check, text=True)


def state(*a):
    subprocess.run([sys.executable, "pipeline/state.py", *map(str, a)], cwd=ROOT)


def thumbnail(pieza, meta):
    """Miniatura 1280x720 desde meta['miniatura'] (escena tipo 'miniatura')."""
    spec = meta.get("miniatura")
    if not spec:
        return None
    sb = {"id": f"{pieza}_mini", "tema": meta.get("tema_miniatura", spec.get("tema", "flat")), "formato": "16:9", "subtitulos": False, "sfx": False,
          "escenas": [dict(spec, tipo="miniatura", dur=2)]}
    p = ROOT / f"media/{pieza}/mini_sb.json"
    p.write_text(json.dumps(sb, ensure_ascii=False))
    out = ROOT / f"out/{pieza}_mini.png"
    run("node", "render.mjs", str(p), "x", f"--still={out}@1", cwd=ROOT / "render")
    jpg = out.with_suffix(".jpg")
    run("ffmpeg", "-loglevel", "error", "-y", "-i", str(out), "-vf", "scale=1280:720", "-q:v", "3", str(jpg))
    return jpg


def producir_pieza(pieza):
    d = ROOT / f"media/{pieza}"
    sbp, metap = d / "storyboard.json", d / "meta.json"
    meta = json.loads(metap.read_text())
    state("set", "voz", "trabajando", f"Narración {pieza}", 10)
    run(sys.executable, "pipeline/assemble.py", "tts", str(sbp.relative_to(ROOT)))
    run(sys.executable, "pipeline/tts.py", f"jobs/tts/{pieza}.json")
    state("set", "voz", "completado", f"Narración {pieza}")
    run(sys.executable, "pipeline/assemble.py", "dur", str(sbp.relative_to(ROOT)))
    sb = json.loads(sbp.read_text())
    vertical = sb.get("formato") == "9:16"
    first, longest = sb["escenas"][0]["dur"], max(s["dur"] for s in sb["escenas"])
    if first > 3.5 or longest > (6 if vertical else 14):
        largas = [s["id"] for s in sb["escenas"] if s["dur"] > (6 if vertical else 14)]
        raise RuntimeError(f"Ritmo {pieza}: primera escena {first}s (máx 3.5), escenas demasiado largas {largas}. El Guionista debe acortar o dividir esas narraciones.")
    if sb.get("musica_auto", True) and not sb.get("musica"):
        sb["musica"] = "musica/pad_ambar.wav"
        sbp.write_text(json.dumps(sb, ensure_ascii=False, indent=1))
    state("set", "editor", "trabajando", f"Render {pieza} ({sb['duracion_total']:.0f}s)", 40)
    (ROOT / "out").mkdir(exist_ok=True)
    mp4 = ROOT / f"out/{pieza}.mp4"
    run("node", "render.mjs", str(sbp), str(mp4), cwd=ROOT / "render")
    state("set", "editor", "completado", f"Render {pieza}")
    state("set", "miniaturas", "trabajando", f"Miniatura {pieza}", 50)
    jpg = thumbnail(pieza, meta)
    state("set", "miniaturas", "completado", f"Miniatura {pieza}")
    state("set", "calidad", "trabajando", f"Control de calidad {pieza}", 50)
    r = run(sys.executable, "pipeline/gate.py", "check", str(mp4), str(sbp), str(metap), check=False)
    if r.returncode != 0:
        state("set", "calidad", "con_errores", f"{pieza}: GATE FAIL", 100, f"{pieza} no pasó el control (ver data/qc/{pieza}.json)")
        raise RuntimeError(f"GATE FAIL {pieza}")
    state("set", "calidad", "completado", f"{pieza}: GATE PASS")
    tag = f"p-{pieza}"
    files = [str(mp4)] + ([str(jpg)] if jpg else [])
    subprocess.run(["gh", "release", "delete", tag, "-y", "--cleanup-tag", "-R", REPO], cwd=ROOT, capture_output=True)
    run("gh", "release", "create", tag, *files, "-R", REPO, "--title", f"{pieza} · {meta.get('titulo', '')}"[:120],
        "--notes", f"Pieza lista para publicar. Control de calidad: PASS ({now()}).", "--latest=false")
    base = f"https://github.com/{REPO}/releases/download/{tag}/"
    return {"video_url": base + mp4.name, "miniatura_url": (base + jpg.name) if jpg else None,
            "duracion": sb["duracion_total"], "formato": sb.get("formato")}


def main():
    only = os.environ.get("ONLY_ID") or None
    for jp in sorted((ROOT / "jobs/produce").glob("*.json")):
        job = json.loads(jp.read_text())
        if only and job["id"] != only:
            continue
        if job.get("estado") not in ("pendiente", "reintentar"):
            continue
        if job.get("intentos", 0) >= MAX_INTENTOS:
            job["estado"] = "fallo"; jp.write_text(json.dumps(job, ensure_ascii=False, indent=1)); continue
        job["intentos"] = job.get("intentos", 0) + 1
        job["estado"] = "en_proceso"; job["inicio"] = now()
        jp.write_text(json.dumps(job, ensure_ascii=False, indent=1))
        job.setdefault("resultados", {})
        try:
            for pieza in job["piezas"]:
                if job["resultados"].get(pieza, {}).get("video_url"):
                    continue
                t0 = time.time()
                res = producir_pieza(pieza)
                res["segundos"] = round(time.time() - t0)
                job["resultados"][pieza] = res
                jp.write_text(json.dumps(job, ensure_ascii=False, indent=1))
            job["estado"] = "listo"; job["fin"] = now()
            state("event", "info", "produccion", f"Pedido {job['id']} listo: {', '.join(job['piezas'])}")
        except Exception as e:
            traceback.print_exc()
            job["estado"] = "reintentar" if job["intentos"] < MAX_INTENTOS else "fallo"
            job["error"] = f"{type(e).__name__}: {e}"[:500]
            state("event", "error" if job["estado"] == "fallo" else "aviso", "produccion",
                  f"Pedido {job['id']} falló (intento {job['intentos']}): {job['error']}",
                  "Se reintenta en la próxima ejecución" if job["estado"] == "reintentar" else "Requiere revisión del Responsable de automatizaciones")
        jp.write_text(json.dumps(job, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
