#!/usr/bin/env python3
"""Arma data/panel.json: todo lo que necesita el panel en un solo archivo (estado, pedidos, posts, eventos, stats, informes)."""
import json, pathlib, datetime

ROOT = pathlib.Path(__file__).resolve().parents[1]
now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).isoformat(timespec="seconds")


def jl(p, n=60):
    out = []
    for f in sorted(p.glob("*.jsonl"))[-3:]:
        for line in f.read_text().splitlines():
            try:
                out.append(json.loads(line))
            except Exception:
                pass
    return out[-n:]


def main():
    d = ROOT / "data"
    # Memoria de Jarvis (orden de Felipe 10/12): índice y data/memoria.json al día en cada ciclo.
    import subprocess, sys
    subprocess.run([sys.executable, str(ROOT / "pipeline/memoria.py"), "indice"], cwd=ROOT)
    try:
        mem = json.loads((d / "memoria.json").read_text())["entradas"]
        memoria = {"total": len(mem), "vigentes": sum(1 for e in mem if e.get("estado", "vigente") == "vigente"),
                   "errores": sum(1 for e in mem if e.get("tipo") == "error"), "pagina": "docs/memoria.html"}
    except Exception:
        memoria = None
    workers = json.loads((ROOT / "workers/workers.json").read_text())["trabajadores"]
    state = json.loads((d / "state.json").read_text()) if (d / "state.json").exists() else {}
    jobs = [json.loads(f.read_text()) for f in sorted((ROOT / "jobs/produce").glob("*.json"))]
    posts = [json.loads(f.read_text()) for f in sorted((d / "posts").glob("*.json"))] if (d / "posts").exists() else []
    stats_files = sorted((d / "stats").glob("*.json")) if (d / "stats").exists() else []
    stats = json.loads(stats_files[-1].read_text()) if stats_files else None
    reports = [f.stem for f in sorted((d / "reports").glob("*.md"))] if (d / "reports").exists() else []
    qc = {}
    for f in sorted((d / "qc").glob("*.json")) if (d / "qc").exists() else []:
        data = json.loads(f.read_text())
        if not isinstance(data, list) or not data:
            continue  # informes de audio (p. ej. L004_audio.json) no son historial de control
        last = data[-1]
        if "resultado" not in last:
            continue  # informes de miniatura (<ID>_miniatura.json) tampoco son historial del GATE
        qc[f.stem] = {"resultado": last["resultado"], "fecha": last["fecha"], "fallas": [r["regla"] for r in last.get("reglas", []) if not r["ok"]]}
    titles = {}
    for m in (ROOT / "media").glob("*/meta.json"):
        try:
            titles[m.parent.name] = json.loads(m.read_text()).get("titulo")
        except Exception:
            pass
    stats_hist = []
    for f in stats_files[-14:]:
        try:
            stats_hist.append(json.loads(f.read_text()))
        except Exception:
            pass
    cal = json.loads((d / "calendar.json").read_text()) if (d / "calendar.json").exists() else None
    research = []
    for f in sorted((ROOT / "research").glob("*.md")):
        first = f.read_text().splitlines()[0].lstrip("# ").strip() if f.read_text().strip() else f.stem
        research.append({"archivo": f.name, "titulo": first})
    last_report = (d / "reports" / f"{reports[-1]}.md").read_text() if reports else None
    try:
        rules = json.loads((ROOT / "pipeline/rules.json").read_text())["reglas"]
    except Exception:
        rules = []
    panel = {"calendario": cal, "stats_historial": stats_hist, "research": research, "ultimo_informe": last_report, "reglas": rules,
             "generado": now, "trabajadores": workers, "estado": state, "pedidos": jobs, "posts": posts, "qc": qc, "titulos": titles,
             "eventos": jl(d / "events"), "historial": jl(d / "history", 120), "stats": stats, "informes": reports,
             "banco": json.loads((ROOT / "ideas/banco.json").read_text())["ideas"][:40], "memoria": memoria}
    (d / "panel.json").write_text(json.dumps(panel, ensure_ascii=False))
    print("panel.json", len(json.dumps(panel)) // 1024, "KB")


if __name__ == "__main__":
    main()
