#!/usr/bin/env python3
"""Snapshot diario de Windsor con formato fijo (orden C003 del Gerente General, 23/12/2026).

Recibe las filas por publicación tal como las entrega Windsor get_data y escribe data/stats/<fecha>.json con
youtube.por_video, tiktok_organic.publicaciones e instagram.publicaciones, con los nombres que lee aprendizaje.py.

Uso:
  python pipeline/snapshot.py --youtube yt.json --tiktok tt.json --instagram ig.json [--resumen extra.json] [--fecha AAAA-MM-DD]

Cada archivo es la respuesta de get_data ({"data": [...]}, una lista de filas o el archivo guardado por la herramienta).
--resumen: JSON opcional con lo demás del snapshot (resúmenes, canal diario); se combina, nunca pisa las 3 listas.
Campos que hay que pedir (del 1 del mes o últimos 30 días hasta hoy):
  youtube: video, video_title, creator_content_type, published_at, views, engaged_views, average_view_percentage, subscribers_gained, shares
  tiktok_organic: video_id, video_caption, video_create_datetime, video_views_count, video_average_time_watched, video_full_watched_rate, video_likes, video_shares
  instagram: media_id, media_caption, timestamp, media_views, media_reach, media_reel_avg_watch_time, media_reel_skip_rate, media_shares, media_saved, media_like_count

Sale con código 1 y NO escribe nada si falta una de las 3 listas o si se cruzan menos de 30 Shorts con data/posts.
"""
import argparse, datetime, json, pathlib, re, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import aprendizaje as A

MIN_SHORTS = 30


def filas(ruta):
    d = json.loads(pathlib.Path(ruta).read_text())
    if isinstance(d, list) and d and isinstance(d[0], dict) and isinstance(d[0].get("data"), list):
        d = d[0]
    if isinstance(d, dict):
        d = d.get("data") if "data" in d else d.get("result")
        if isinstance(d, dict):
            d = d.get("data")
    if not isinstance(d, list):
        raise SystemExit(f"ERROR: {ruta} no trae filas de Windsor (¿consulta pendiente?)")
    return d


def hora_art(s):
    """Windsor entrega UTC (con Z, +0000 o sin zona) -> hora argentina con -03:00."""
    if not s:
        return None
    s = re.sub(r"([+-]\d{2})(\d{2})$", r"\1:\2", s.replace(" ", "T").replace("Z", "+00:00"))
    t = datetime.datetime.fromisoformat(s)
    if not t.tzinfo:
        t = t.replace(tzinfo=datetime.timezone.utc)
    return t.astimezone(A.TZ).isoformat(timespec="seconds")


def pct(x):
    return None if x is None else round(float(x) * 100, 2)


def main(argv):
    ap = argparse.ArgumentParser()
    for k in ("youtube", "tiktok", "instagram"):
        ap.add_argument(f"--{k}", required=True)
    ap.add_argument("--resumen")
    ap.add_argument("--fecha", default=datetime.datetime.now(A.TZ).date().isoformat())
    ap.add_argument("--salida", help="solo para pruebas: otra ruta de salida")
    a = ap.parse_args(argv)

    yt = [{"video_id": r["video"], "titulo": r.get("video_title"),
           "tipo": "short" if r.get("creator_content_type") == "shorts" else "largo",
           "publicado": hora_art(r.get("published_at")), "vistas": r.get("views"),
           "vistas_con_interes": r.get("engaged_views"), "pct_visto_medio": r.get("average_view_percentage"),
           "suscriptores_ganados": r.get("subscribers_gained"), "compartidos": r.get("shares")}
          for r in filas(a.youtube) if r.get("video")]
    tt = [{"video_id": r["video_id"], "texto": (r.get("video_caption") or "")[:60],
           "publicado": hora_art(r.get("video_create_datetime")), "vistas": r.get("video_views_count"),
           "tiempo_medio_visto_s": r.get("video_average_time_watched"),
           "visto_completo_pct": pct(r.get("video_full_watched_rate")), "compartidos": r.get("video_shares"),
           "me_gusta": r.get("video_likes")} for r in filas(a.tiktok) if r.get("video_id")]
    ig = [{"media_id": r["media_id"], "texto": (r.get("media_caption") or "")[:60],
           "publicado_art": hora_art(r.get("timestamp")), "vistas": r.get("media_views"),
           "alcance": r.get("media_reach"),
           "tiempo_medio_visto_s": None if r.get("media_reel_avg_watch_time") is None
           else round(r["media_reel_avg_watch_time"] / 1000, 2),
           "saltado_3s_pct": pct(r.get("media_reel_skip_rate")), "compartidos": r.get("media_shares"),
           "guardados": r.get("media_saved"), "me_gusta": r.get("media_like_count")}
          for r in filas(a.instagram) if r.get("media_id")]
    vacias = [n for n, l in (("youtube", yt), ("tiktok", tt), ("instagram", ig)) if not l]
    if vacias:
        print("ERROR: listas vacías:", ", ".join(vacias))
        return 1

    out = pathlib.Path(a.salida) if a.salida else A.ROOT / "data" / "stats" / f"{a.fecha}.json"
    snap = json.loads(out.read_text()) if out.exists() else {}
    if a.resumen:
        for k, v in json.loads(pathlib.Path(a.resumen).read_text()).items():
            snap[k] = {**snap[k], **v} if isinstance(v, dict) and isinstance(snap.get(k), dict) else v
    snap["fecha"] = a.fecha
    snap["actualizado"] = datetime.datetime.now(A.TZ).isoformat(timespec="seconds")
    snap.setdefault("fuente", "Windsor get_data (youtube 133864, tiktok_organic, instagram), por publicación. "
                              "Formato fijo de pipeline/snapshot.py.")
    snap.setdefault("youtube", {})["por_video"] = yt
    snap.setdefault("tiktok_organic", {})["publicaciones"] = tt
    snap.setdefault("instagram", {})["publicaciones"] = ig

    cruzadas = A.emparejar(snap, A.cargar_posts())
    n = len({i for i, _ in cruzadas})
    if n < MIN_SHORTS:
        print(f"ERROR: solo se cruzan {n} Shorts con data/posts (mínimo {MIN_SHORTS}); no se escribe nada")
        return 1
    out.write_text(json.dumps(snap, ensure_ascii=False, indent=1))
    print(f"SNAPSHOT OK {out}: {len(yt)} YouTube, {len(tt)} TikTok, {len(ig)} Instagram; "
          f"{len(cruzadas)} publicaciones de {n} Shorts cruzadas")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
