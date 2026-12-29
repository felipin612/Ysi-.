#!/usr/bin/env python3
"""Arma yt.json, tt.json e ig.json para snapshot.py SIN Windsor (sus lecturas quedaron en pausa el 29/12/2026).

  python pipeline/filas_sin_windsor.py --composio <respuesta de datos() guardada> --buffer <list_posts guardado> <carpeta de salida>

--composio: respuesta guardada del workbench con las líneas CANAL, FILAS y ANALYTICS (pipeline/composio_youtube.py).
Sin --composio (cupo agotado, lo normal a la noche) escribe solo tt.json e ig.json: para YouTube usar data/stats/filas/<fecha>_yt.json, que deja
el ciclo de Producción a la mañana, y decir la hora.
--buffer: list_posts de Instagram y TikTok, status sent, includeMetrics true, first 100, guardado en archivo.
Buffer no da "visto completo" (TikTok) ni "salto a los 3 s" (Instagram): quedan vacíos, no se estiman. Una publicación cuyas
métricas son anteriores a su salida queda sin vistas (no en cero).
"""
import argparse, json, pathlib, re

ap = argparse.ArgumentParser()
ap.add_argument("--composio"); ap.add_argument("--buffer", required=True); ap.add_argument("salida")
a = ap.parse_args()
sal = pathlib.Path(a.salida); sal.mkdir(parents=True, exist_ok=True)

yt, pub = [], []


def seg(iso):
    h, m, s = (int(x or 0) for x in re.fullmatch(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso).groups())
    return h * 3600 + m * 60 + s


if a.composio:
    txt = json.loads(pathlib.Path(a.composio).read_text())["data"]["stdout"]
    linea = lambda k: json.JSONDecoder().raw_decode(re.search(rf"^{k} (.*)$", txt, re.M).group(1))[0]
    priv = {r[0]: r for r in linea("ANALYTICS") or []}
    for v, tit, t, dur, vis, lik, com, vista in linea("FILAS"):
        pub.append({"video": v, "video_title": tit, "published_at": t, "video_length": seg(dur) if dur.startswith("PT") else None,
                    "video_view_count": vis, "video_like_count": lik, "video_comment_count": com, "privacidad": vista})
        if vista == "public" and v in priv:
            _, w, eng, pct, sub, sh = priv[v]
            yt.append({"video": v, "video_title": tit, "creator_content_type": "shorts" if seg(dur) <= 180 else "videoOnDemand",
                       "published_at": t, "views": w, "engaged_views": eng, "average_view_percentage": round(pct, 2), "subscribers_gained": sub, "shares": sh})
b = json.loads(pathlib.Path(a.buffer).read_text())
b = b[0] if isinstance(b, list) else b
tt, ig = [], []
for e in b["edges"]:
    n = e["node"]; m = {x["type"]: x["value"] for x in n.get("metrics") or []}
    if not n.get("sentAt") or (n.get("metricsUpdatedAt") or "") < n["sentAt"]:
        m = {}
    if n["channelService"] == "tiktok":
        tt.append({"video_id": n["id"], "video_caption": n["text"], "video_create_datetime": n["sentAt"], "video_views_count": m.get("views"),
                   "video_average_time_watched": m.get("averageTimeWatched"), "video_likes": m.get("reactions"), "video_shares": m.get("shares")})
    elif n["channelService"] == "instagram":
        w = m.get("averageTimeWatched")
        ig.append({"media_id": n["id"], "media_caption": n["text"], "timestamp": n["sentAt"], "media_views": m.get("views"), "media_reach": m.get("reach"),
                   "media_reel_avg_watch_time": None if w is None else w * 1000, "media_shares": m.get("shares"), "media_saved": m.get("saves"),
                   "media_like_count": m.get("reactions")})
for k, f in (("yt", yt), ("tt", tt), ("ig", ig), ("pub", pub)):
    if not f:
        continue
    (sal / f"{k}.json").write_text(json.dumps({"data": f}, ensure_ascii=False, indent=1))
print(f"FILAS OK {sal}: {len(yt)} YouTube, {len(tt)} TikTok, {len(ig)} Instagram, {len(pub)} en el contador público")
