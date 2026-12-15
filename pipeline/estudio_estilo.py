"""Estudio de estilo cuadro por cuadro de videos de referencia (orden de Felipe, correo 14/12/2026 21:16 ART:
"analizá los estilos fotograma por fotograma y utilizalo para los siguientes videos").

Mide el ESTILO (ritmo de cortes, duración de planos, movimiento de cámara, brillo/saturación/paleta, sonoridad,
velocidad de la voz) para traducirlo a parámetros propios. Los videos ajenos se bajan solo al disco temporal del
runner y NO se guardan en el repo (regla 7): al repo van solo números (research/estilo_atom/*.json). Las hojas de
fotogramas van a un artefacto de Actions de corta duración, solo para que Jarvis las mire.

Uso: python pipeline/estudio_estilo.py <carpeta_videos> <salida_json_dir> <hojas_dir>
"""
import json, pathlib, subprocess, sys

import cv2
import numpy as np


def probe(p):
    j = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(p)]))
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    num, den = v.get("avg_frame_rate", "30/1").split("/")
    return {"ancho": v["width"], "alto": v["height"], "fps": round(float(num) / max(1, float(den)), 2),
            "duracion": round(float(j["format"]["duration"]), 2)}


def cortes(p):
    from scenedetect import detect, ContentDetector
    escenas = detect(str(p), ContentDetector(threshold=27.0))
    return [(s.get_seconds(), e.get_seconds()) for s, e in escenas]


def cuadros(p, cada=0.25):
    cap = cv2.VideoCapture(str(p))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    paso = max(1, int(round(fps * cada)))
    i, out = 0, []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        if i % paso == 0:
            out.append((i / fps, cv2.resize(f, (270, 480))))
        i += 1
    return out


def paleta(frames, k=6):
    px = np.concatenate([f.reshape(-1, 3)[::37] for _, f in frames]).astype(np.float32)
    _, lab, cen = cv2.kmeans(px, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 1.0), 3, cv2.KMEANS_PP_CENTERS)
    cnt = np.bincount(lab.ravel(), minlength=k) / len(lab)
    orden = np.argsort(-cnt)
    return [{"hex": "#%02x%02x%02x" % tuple(int(c) for c in cen[i][::-1]), "peso": round(float(cnt[i]), 3)} for i in orden]


def movimiento(frames):
    """Flujo óptico medio entre cuadros vecinos (px por cuadro a 270x480) y tipo de movimiento dominante."""
    mags, zooms, pans = [], [], []
    g0 = None
    for _, f in frames:
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        if g0 is not None:
            fl = cv2.calcOpticalFlowFarneback(g0, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
            mags.append(float(np.linalg.norm(fl, axis=2).mean()))
            h, w = g.shape
            yy, xx = np.mgrid[0:h, 0:w]
            rx, ry = xx - w / 2, yy - h / 2
            r = np.sqrt(rx ** 2 + ry ** 2) + 1e-6
            zooms.append(float(((fl[..., 0] * rx + fl[..., 1] * ry) / r).mean()))   # >0 acercamiento
            pans.append((float(fl[..., 0].mean()), float(fl[..., 1].mean())))
        g0 = g
    if not mags:
        return {}
    pans = np.array(pans)
    return {"flujo_medio": round(float(np.mean(mags)), 3), "flujo_p90": round(float(np.percentile(mags, 90)), 3),
            "zoom_medio": round(float(np.mean(zooms)), 4), "cuadros_con_zoom_%": round(100 * float(np.mean(np.abs(zooms) > 0.15)), 1),
            "paneo_medio_x": round(float(pans[:, 0].mean()), 3), "paneo_medio_y": round(float(pans[:, 1].mean()), 3),
            "cuadros_quietos_%": round(100 * float(np.mean(np.array(mags) < 0.15)), 1)}


def color(frames):
    hsv = np.stack([cv2.cvtColor(f, cv2.COLOR_BGR2HSV).reshape(-1, 3).mean(0) for _, f in frames])
    return {"brillo_medio": round(float(hsv[:, 2].mean()) / 255, 3), "saturacion_media": round(float(hsv[:, 1].mean()) / 255, 3),
            "brillo_desvio": round(float(hsv[:, 2].std()) / 255, 3)}


def texto_en_pantalla(frames):
    """Aproximación: fracción de cuadros con bloques de alto contraste tipo subtítulo, y su altura media (0 arriba, 1 abajo)."""
    alturas, con = [], 0
    for _, f in frames:
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        bw = cv2.morphologyEx(g, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8))
        _, bw = cv2.threshold(bw, 80, 255, cv2.THRESH_BINARY)
        bw = cv2.morphologyEx(bw, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (15, 3)))
        cs, _ = cv2.findContours(bw, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cajas = [cv2.boundingRect(c) for c in cs]
        cajas = [b for b in cajas if b[2] > 60 and 10 < b[3] < 70 and b[2] / b[3] > 2.5]
        if cajas:
            con += 1
            alturas.append(np.mean([(b[1] + b[3] / 2) / f.shape[0] for b in cajas]))
    return {"cuadros_con_texto_%": round(100 * con / max(1, len(frames)), 1),
            "altura_texto_media": round(float(np.mean(alturas)), 3) if alturas else None}


def audio(p):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(p), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
    lufs = None
    for line in r.stderr.splitlines()[::-1]:
        if line.strip().startswith("I:") and "LUFS" in line:
            lufs = float(line.split()[1]); break
    return {"lufs_integrado": lufs}


_ASR = None


def voz(p):
    global _ASR
    try:
        from faster_whisper import WhisperModel
        if _ASR is None:
            _ASR = WhisperModel("small", device="cpu", compute_type="int8")
        segs, _ = _ASR.transcribe(str(p), language="es", word_timestamps=True)
        ws = [w for s in segs for w in (s.words or [])]
    except Exception as e:   # video sin audio u otro problema: no frena el estudio
        return {"error": str(e)[:120]}
    if len(ws) < 5:
        return {"palabras": len(ws)}
    habla = ws[-1].end - ws[0].start
    pausas = [b.start - a.end for a, b in zip(ws, ws[1:])]
    return {"palabras": len(ws), "palabras_por_seg": round(len(ws) / max(0.1, habla), 2),
            "primera_palabra_s": round(ws[0].start, 2), "pausas_mayores_04s": int(sum(p > 0.4 for p in pausas)),
            "pausa_media_s": round(float(np.mean(pausas)), 3)}


def hoja(frames, cortes_, destino, titulo):
    """Hoja de contacto: un cuadro por plano (arriba) + un cuadro por segundo (abajo)."""
    import math
    planos = []
    for s, e in cortes_[:24]:
        t = (s + e) / 2
        planos.append(min(frames, key=lambda fr: abs(fr[0] - t))[1])
    seg = [f for t, f in frames if abs(t - round(t)) < 0.13][:48]
    filas = []
    for grupo in (planos, seg):
        if not grupo:
            continue
        col = 8
        for i in range(0, len(grupo), col):
            fila = grupo[i:i + col] + [np.zeros_like(grupo[0])] * (col - len(grupo[i:i + col]))
            filas.append(np.hstack([cv2.resize(x, (135, 240)) for x in fila]))
    if filas:
        img = np.vstack(filas)
        cv2.putText(img, titulo[:60], (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 255), 1)
        cv2.imwrite(str(destino), img, [cv2.IMWRITE_JPEG_QUALITY, 80])


def main(vdir, odir, hdir):
    vdir, odir, hdir = map(pathlib.Path, (vdir, odir, hdir))
    odir.mkdir(parents=True, exist_ok=True); hdir.mkdir(parents=True, exist_ok=True)
    resumen, vistos = [], set()
    import hashlib
    for p in sorted(vdir.glob("*.mp4")):
        h = hashlib.md5(p.read_bytes()).hexdigest()
        if h in vistos or p.stat().st_size < 1_000_000:   # duplicados y clips de muestra muy cortos
            continue
        vistos.add(h)
        info = {"id": p.stem, **probe(p)}
        meta = p.with_suffix(".info.json")
        if meta.exists():
            m = json.loads(meta.read_text())
            info.update(titulo=m.get("title") or m.get("description", "")[:80], url=m.get("webpage_url"), vistas=m.get("view_count"))
        cs = cortes(p)
        dur = [round(e - s, 2) for s, e in cs] or [info["duracion"]]
        frames = cuadros(p)
        info.update(planos=len(dur), plano_medio_s=round(float(np.mean(dur)), 2), plano_mediana_s=round(float(np.median(dur)), 2),
                    plano_min_s=min(dur), plano_max_s=max(dur), cortes_por_10s=round(10 * len(dur) / info["duracion"], 2),
                    primer_corte_s=round(cs[0][1], 2) if cs else None, duraciones_planos=dur)
        info["movimiento"] = movimiento(frames)
        info["color"] = color(frames)
        info["paleta"] = paleta(frames)
        info["texto"] = texto_en_pantalla(frames)
        info["audio"] = audio(p)
        info["voz"] = voz(p)
        (odir / f"{p.stem}.json").write_text(json.dumps(info, ensure_ascii=False, indent=1))
        hoja(frames, cs, hdir / f"{p.stem}.jpg", f"{p.stem} {info.get('titulo', '')}")
        resumen.append({k: info[k] for k in ("id", "duracion", "planos", "plano_medio_s", "cortes_por_10s") if k in info})
        print(json.dumps(resumen[-1], ensure_ascii=False), flush=True)
    (odir / "_resumen.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main(*sys.argv[1:4])
