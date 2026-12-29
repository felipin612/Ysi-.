"""YouTube por Composio, sin Buffer ni lecturas de Windsor (desde 29/12/2026).

NO se corre acá: pegar el contenido en COMPOSIO_REMOTE_WORKBENCH (ahí existen upload_local_file, run_composio_tool y
proxy_execute; la conexión `youtube` es la del canal). Antes, COMPOSIO_SEARCH_TOOLS con generate_id para abrir la sesión.

subir("S048", "4a70561b890e...", "2027-01-01T18:00:00-03:00")  -> sube PRIVADO y programa la salida (publishAt), marca IA.
    sha256: el del último PASS de data/qc/<ID>.json. Si no coincide con el release, no sube.
    Nunca repetir a ciegas si da error: mirar antes la lista de datos(), puede haber subido.
datos("2026-12-01", "2026-12-29")  -> imprime FILAS (contador público) y ANALYTICS (dato privado).
    Guardar la respuesta en un archivo y pasarla a pipeline/filas_sin_windsor.py.
La miniatura se pone después con Windsor `update_video_thumbnail` (esa acción sigue funcionando).
"""
import hashlib, json, subprocess

RAW = "https://raw.githubusercontent.com/felipin612/Ysi-./main/"
REL = "https://github.com/felipin612/Ysi-./releases/download/"
API = "https://www.googleapis.com/youtube/v3/"


def subir(pid, sha256, publicar):
    p = f"/home/user/{pid}.mp4"
    subprocess.run(["curl", "-sfL", "-o", p, f"{REL}p-{pid}/{pid}.mp4"], check=True)
    assert len(sha256) >= 12 and hashlib.sha256(open(p, "rb").read()).hexdigest().startswith(sha256), "sha distinto del GATE PASS"
    m = json.loads(subprocess.run(["curl", "-sfL", f"{RAW}media/{pid}/meta.json"], capture_output=True, check=True).stdout)
    assert not m.get("demo"), "pieza de demostración"
    u, e = upload_local_file(p)
    r, e = run_composio_tool("YOUTUBE_MULTIPART_UPLOAD_VIDEO", {
        "title": m["titulo"], "description": m["descripcion"], "tags": m["etiquetas"], "categoryId": str(m["categoria_youtube"]),
        "privacyStatus": "private", "videoFile": {"name": f"{pid}.mp4", "mimetype": "video/mp4", "s3key": u["s3key"]}})
    if e:
        print("ERROR al subir", pid, str(e)[:500]); return None
    vid = r["data"]["video"]["id"]
    x, e = proxy_execute("PUT", API + "videos", "youtube", query_params={"part": "status"}, body={"id": vid, "status": {
        "privacyStatus": "private", "publishAt": publicar, "selfDeclaredMadeForKids": False, "containsSyntheticMedia": True,
        "embeddable": True, "license": "youtube", "publicStatsViewable": True}})
    print("SUBIDO", pid, vid, (x or {}).get("status"), e)
    return vid


def datos(desde, hasta):
    c, e = proxy_execute("GET", API + "channels", "youtube", query_params={"part": "statistics,contentDetails", "mine": "true"})
    c = c["items"][0]; lista = c["contentDetails"]["relatedPlaylists"]["uploads"]
    print("CANAL", json.dumps(c["statistics"]))
    ids, tok = [], None
    while True:
        q = {"part": "contentDetails", "playlistId": lista, "maxResults": "50"}
        if tok: q["pageToken"] = tok
        p, e = proxy_execute("GET", API + "playlistItems", "youtube", query_params=q)
        ids += [i["contentDetails"]["videoId"] for i in p["items"]]; tok = p.get("nextPageToken")
        if not tok: break
    f = []
    for k in range(0, len(ids), 50):
        v, e = proxy_execute("GET", API + "videos", "youtube", query_params={"part": "snippet,statistics,contentDetails,status", "id": ",".join(ids[k:k + 50])})
        f += [[i["id"], i["snippet"]["title"], i["snippet"]["publishedAt"], i["contentDetails"]["duration"], int(i["statistics"].get("viewCount", 0)),
               int(i["statistics"].get("likeCount", 0)), int(i["statistics"].get("commentCount", 0)), i["status"]["privacyStatus"]] for i in v["items"]]
    print("FILAS", json.dumps(f, ensure_ascii=False, separators=(",", ":")))
    a, e = proxy_execute("GET", "https://youtubeanalytics.googleapis.com/v2/reports", "youtube", query_params={
        "ids": "channel==MINE", "startDate": desde, "endDate": hasta, "dimensions": "video", "sort": "-views", "maxResults": "200",
        "metrics": "views,engagedViews,averageViewPercentage,subscribersGained,shares"})
    print("ANALYTICS", json.dumps((a or {}).get("rows"), separators=(",", ":")), e)
