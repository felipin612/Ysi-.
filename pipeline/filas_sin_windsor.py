#!/usr/bin/env python3
"""Arma yt.json, tt.json e ig.json para snapshot.py SIN Windsor (sus lecturas quedaron en pausa el 29/12/2026).

  python pipeline/filas_sin_windsor.py --composio <respuesta de datos() guardada> --buffer <list_posts guardado> <carpeta de salida>

--composio: respuesta guardada del workbench con las líneas CANAL, FILAS y ANALYTICS (pipeline/composio_youtube.py).
--batch: respuestas guardadas de COMPOSIO_MULTI_EXECUTE_TOOL con YOUTUBE_BATCH_GET_VIDEO_STATS (part id,snippet,statistics,contentDetails)
y YOUTUBE_QUERY_ANALYTICS (dimensions video, mismas métricas que datos()). Siguen andando cuando --composio da quotaExceeded (visto 29 al 31/12).
No traen título ni privacidad: el título sale del último _pub.json y de data/posts; un video con salida futura en data/posts va como private.
Sin --composio ni --batch (cupo agotado, lo normal a la noche) escribe solo tt.json e ig.json: para YouTube usar data/stats/filas/<fecha>_yt.json, que deja
el ciclo de Producción a la mañana, y decir la hora.
--buffer: list_posts de Instagram y TikTok, status sent, includeMetrics true, first 100, guardado en archivo.
Buffer no da "visto completo" (TikTok) ni "salto a los 3 s" (Instagram): quedan vacíos, no se estiman. Una publicación cuyas
métricas son anteriores a su salida queda sin vistas (no en cero).
"""
import argparse, datetime, json, pathlib, re

ap = argparse.ArgumentParser()
ap.add_argument("--composio"); ap.add_argument("--batch", nargs="*", default=[]); ap.add_argument("--buffer"); ap.add_argument("salida")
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
if a.batch:
    ROOT = pathlib.Path(__file__).resolve().parents[1]
    tit, sale = {}, {}
    for f in sorted((ROOT / "data/stats/filas").glob("*_pub.json")):
        tit.update({r["video"]: r["video_title"] for r in json.loads(f.read_text())["data"]})
    for f in (ROOT / "data/posts").glob("*__youtube.json"):
        d = json.loads(f.read_text()); v = d.get("video_id") or d["post_id"]
        tit.setdefault(v, d.get("titulo")); sale[v] = d.get("programado")
    its, priv = {}, {}
    for f in a.batch:
        for r in json.loads(pathlib.Path(f).read_text())["data"]["results"]:
            d = r["response"].get("data") or {}
            its.update({i["id"]: i for i in d.get("items") or []})
            if [c["name"] for c in d.get("columnHeaders") or []][:2] == ["video", "views"]:
                priv.update({x[0]: x for x in d.get("rows") or []})
    ahora = datetime.datetime.now(datetime.timezone.utc)
    for v, i in its.items():
        s, dur = i["statistics"], int(float(i["contentDetails"]["duration"].rstrip("s")))
        futuro = bool(sale.get(v)) and datetime.datetime.fromisoformat(sale[v]) > ahora
        base = {"video": v, "video_title": tit.get(v), "published_at": i["snippet"]["publishTime"]}
        pub.append({**base, "video_length": dur, "video_view_count": int(s.get("viewCount", 0)), "video_like_count": int(s.get("likeCount", 0)),
                    "video_comment_count": int(s.get("commentCount", 0)), "privacidad": "private" if futuro else "public"})
        if not futuro and v in priv:
            _, w, eng, pct, sub, sh = priv[v]
            yt.append({"video": v, "video_title": tit.get(v), "creator_content_type": "shorts" if dur <= 180 else "videoOnDemand", "published_at": i["snippet"]["publishTime"],
                       "views": int(w), "engaged_views": int(eng), "average_view_percentage": round(float(pct), 2), "subscribers_gained": int(sub), "shares": int(sh)})
b = json.loads(pathlib.Path(a.buffer).read_text()) if a.buffer else {"edges": []}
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
