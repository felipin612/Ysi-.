#!/usr/bin/env python3
"""Registro de publicaciones (una por pieza y plataforma; nunca se sobrescribe).

  python pipeline/posts.py add <ID> <plataforma> <post_id> <fecha_programada_iso> [url]
  python pipeline/posts.py update <ID> <plataforma> <campo> <valor>      (p. ej. estado publicado, url, video_id)
  python pipeline/posts.py list
"""
import json, pathlib, sys, datetime

ROOT = pathlib.Path(__file__).resolve().parents[1]
D = ROOT / "data/posts"
now = lambda: datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).isoformat(timespec="seconds")


def main(a):
    D.mkdir(parents=True, exist_ok=True)
    if a[0] == "list":
        for f in sorted(D.glob("*.json")):
            d = json.loads(f.read_text()); print(d["id"], d["plataforma"], d.get("estado"), d.get("programado"), d.get("titulo"))
        return 0
    pid, plat = a[1], a[2]
    f = D / f"{pid}__{plat}.json"
    if a[0] == "add":
        if f.exists():
            print("ya existe (no se duplica):", f); return 1
        meta = json.loads((ROOT / f"media/{pid}/meta.json").read_text())
        sb = json.loads((ROOT / f"media/{pid}/storyboard.json").read_text())
        qc = json.loads((ROOT / f"data/qc/{pid}.json").read_text())[-1] if (ROOT / f"data/qc/{pid}.json").exists() else {}
        if qc.get("resultado") != "PASS":
            print("sin GATE PASS registrado: no se registra"); return 1
        f.write_text(json.dumps({"id": pid, "plataforma": plat, "post_id": a[3], "programado": a[4], "url": a[5] if len(a) > 5 else None,
                                 "estado": "programado", "registrado": now(), "sha256": qc.get("sha256"), "formato": sb.get("formato"),
                                 "tema": sb.get("tema"), "categoria": meta.get("categoria"), "idea": meta.get("idea"), "titulo": meta.get("titulo"),
                                 "duracion": sb.get("duracion_total"), "largo_relacionado": meta.get("largo_relacionado")}, ensure_ascii=False, indent=1))
        print("registrado", f)
    elif a[0] == "update":
        d = json.loads(f.read_text()); d[a[3]] = a[4]; d.setdefault("cambios", []).append({"t": now(), a[3]: a[4]})
        f.write_text(json.dumps(d, ensure_ascii=False, indent=1)); print("actualizado", f)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
