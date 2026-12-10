#!/usr/bin/env python3
"""Control de calidad automático de ¿Y SI...?. Ningún video se publica sin "GATE PASS".

Uso:
  python pipeline/gate.py check <video.mp4> <storyboard.json> <meta.json>
  python pipeline/gate.py record <video.mp4> <plataforma> <post_id> <id_pieza>
Escribe el resultado en data/qc/<id>.json (historial, nunca se sobrescribe un PASS anterior).
"""
import hashlib, json, pathlib, re, subprocess, sys, datetime

ROOT = pathlib.Path(__file__).resolve().parents[1]
NOW = lambda: datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).isoformat(timespec="seconds")


def sh(*a):
    return subprocess.run(a, capture_output=True, text=True)


def probe(v):
    out = json.loads(sh("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", v).stdout)
    vs = next(s for s in out["streams"] if s["codec_type"] == "video")
    au = next((s for s in out["streams"] if s["codec_type"] == "audio"), None)
    num, den = map(int, vs["r_frame_rate"].split("/"))
    return dict(w=vs["width"], h=vs["height"], fps=num / den, vcodec=vs["codec_name"], acodec=au and au["codec_name"],
                dur=float(out["format"]["duration"]))


def sha(v):
    h = hashlib.sha256()
    with open(v, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def loudness(v):
    r = sh("ffmpeg", "-hide_banner", "-nostats", "-i", v, "-af", "ebur128=peak=true", "-f", "null", "-").stderr
    I = re.findall(r"I:\s+(-?[\d.]+) LUFS", r)
    P = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)
    return (float(I[-1]) if I else None, float(P[-1]) if P else None)


def silences(v, min_s=2.5):
    r = sh("ffmpeg", "-hide_banner", "-nostats", "-i", v, "-af", f"silencedetect=noise=-45dB:d={min_s}", "-f", "null", "-").stderr
    return [float(x) for x in re.findall(r"silence_duration: ([\d.]+)", r)]


def black(v):
    r = sh("ffmpeg", "-hide_banner", "-nostats", "-i", v, "-vf", "blackdetect=d=0.5:pix_th=0.08", "-an", "-f", "null", "-").stderr
    return re.findall(r"black_duration:([\d.]+)", r)


def frozen(v):
    r = sh("ffmpeg", "-hide_banner", "-nostats", "-i", v, "-vf", "freezedetect=n=0.001:d=4", "-an", "-f", "null", "-").stderr
    return re.findall(r"freeze_duration: ([\d.]+)", r)


def posted_hashes():
    hs = set()
    for p in (ROOT / "data/posts").glob("*.json"):
        try:
            hs.add(json.loads(p.read_text()).get("sha256"))
        except Exception:
            pass
    return hs


def check(video, sb_path, meta_path):
    sb = json.loads(pathlib.Path(sb_path).read_text())
    meta = json.loads(pathlib.Path(meta_path).read_text())
    vertical = sb.get("formato") == "9:16"
    p = probe(video)
    res = []
    ok = lambda rid, cond, detail="": res.append({"regla": rid, "ok": bool(cond), "detalle": detail})

    want = (1080, 1920) if vertical else (1920, 1080)
    ok("R01", (p["w"], p["h"]) == want and abs(p["fps"] - 30) < 0.01 and p["vcodec"] == "h264" and p["acodec"] == "aac",
       f"{p['w']}x{p['h']} {p['fps']:.2f}fps {p['vcodec']}/{p['acodec']}")
    explicativo = sb.get("tipo_largo") == "explicativo"
    # Largos 10:00-14:59 (orden de Felipe 03/12). Explicativos: 13:00 en adelante (orden 04/12), tope 20:00 por el límite de 300 min de Actions.
    lo, hi = (20, 59.5) if vertical else ((780, 1200) if explicativo else (600, 899))
    ok("R02", lo <= p["dur"] <= hi, f"{p['dur']:.1f}s (permitido {lo}-{hi}{', explicativo' if explicativo else ''})")

    if not vertical:
        prev = sorted((ROOT / "data/posts").glob("*.json"))
        last = None
        for f in reversed(prev):
            d = json.loads(f.read_text())
            if d.get("formato") == "16:9" and d.get("id") != sb.get("id"):
                last = d.get("tema"); break
        ok("R03", last != sb.get("tema"), f"tema {sb.get('tema')} / anterior {last}")
    else:
        ok("R03", True, "no aplica a verticales")

    I, P = loudness(video)
    sil = silences(video)
    ok("R04", I is not None and -18 <= I <= -12 and (P is None or P <= -1.0) and not sil,
       f"{I} LUFS, pico {P} dBFS, silencios largos {sil}")
    bl, fr = black(video), frozen(video)
    has_quote = any(s.get("tipo") == "cita" for s in sb["escenas"])
    ok("R05", not bl and (not fr or has_quote), f"negro {bl} congelado {fr}")

    first = sb["escenas"][0]
    nw = len(str(first.get("narracion", "")).split())
    ok("R06", first.get("dur", 99) <= 5.5 and nw <= 14 and first.get("tipo") in ("gancho", "titulo", "pregunta", "numero", "personaje"),
       f"gancho: {first.get('tipo')} {first.get('dur')}s, {nw} palabras (máx 5.5 s y 14 palabras)")
    mx = max(s.get("dur", 0) for s in sb["escenas"])
    ok("R07", mx <= (6 if vertical else 14), f"escena más larga {mx}s")

    vdirs = {pathlib.Path(s["audio"]).parent for s in sb["escenas"] if s.get("audio")}
    ok("R08", bool(vdirs) and all((ROOT / d / "_motor.json").exists() for d in vdirs), f"carpetas de voz {sorted(map(str, vdirs))}")

    data_scenes = [s for s in sb["escenas"] if s.get("tipo") in ("numero", "barras", "linea", "iconos")]
    ok("R09", sb.get("verificado") is True and all(s.get("fuente") for s in data_scenes),
       f"verificado={sb.get('verificado')} escenas con cifra sin fuente: {[s.get('id') for s in data_scenes if not s.get('fuente')]}")

    title = meta.get("titulo", "")
    shout = re.sub(r"¿Y SI\.\.\.\?", "", title)
    bad_caps = [w for w in re.findall(r"\b[A-ZÁÉÍÓÚÑ]{4,}\b", shout)]
    has_src = "Fuentes" in meta.get("descripcion", "")
    ok("R10", 0 < len(title) <= 70 and not bad_caps and has_src,
       f"título {len(title)} car., mayúsculas {bad_caps}, sección 'Fuentes' en la descripción: {has_src}")

    expected = sum(round(s.get("dur", 0) * 30) for s in sb["escenas"]) / 30
    short_audio = []
    for s in sb["escenas"]:
        if s.get("audio"):
            a = ROOT / s["audio"]
            d = float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(a)).stdout or 0)
            if s["dur"] < d + 0.2 + sb.get("respiro", 0.15):
                short_audio.append(s.get("id"))
    ok("R11", abs(p["dur"] - expected) <= 0.5 and not short_audio, f"video {p['dur']:.2f}s vs escenas {expected:.2f}s; escenas cortas {short_audio}")

    h = sha(video)
    ok("R12", h not in posted_hashes(), h[:16])

    # R15 (orden de Felipe 07/12): un corto sin largo relacionado no remite al "video completo"/"historia completa".
    if vertical and not meta.get("largo_relacionado"):
        txt = json.dumps(sb.get("escenas", []), ensure_ascii=False) + " " + meta.get("descripcion", "") + " " + meta.get("leyenda", "")
        remite = re.findall(r"(?i)(historia completa|video completo|v[ií]deo entero|completo en (el canal|youtube)|en el canal|en (nuestro )?youtube)", txt)
        ok("R15", not remite, f"remisiones al largo sin largo_relacionado: {[m[0] for m in remite][:3]}")
    else:
        ok("R15", True, "no aplica (largo o corto con largo_relacionado)")

    # R13 (orden de Felipe 10/12): estándar de miniaturas. Reglas del meta + informe de imagen (vista en celular) de miniatura_check.py.
    if meta.get("demo"):
        ok("R13", True, "demo: no se publica")
    else:
        sys.path.insert(0, str(ROOT / "pipeline"))
        import miniatura_check as mc
        mres = mc.revisar_meta(meta, sb.get("id"))
        fallas = [f"{rg}: {dt}" for n, rg, dt in mres if n == "FAIL"]
        qm = ROOT / f"data/qc/{sb.get('id')}_miniatura.json"
        if qm.exists():
            ult = json.loads(qm.read_text())[-1]
            fallas += [f"{x['regla']}: {x['detalle']}" for x in ult["reglas"] if x["nivel"] == "FAIL" and x["regla"] in ("contraste", "legible_celular")]
        else:
            fallas.append("falta la vista en celular (pipeline/miniatura_check.py imagen)")
        ok("R13", not fallas, "; ".join(fallas)[:400] or "idea única, 2–3 palabras, protagonista, variedad y vista en celular OK")

    passed = all(r["ok"] for r in res)
    out = ROOT / "data/qc"; out.mkdir(parents=True, exist_ok=True)
    rec = {"id": sb.get("id"), "video": str(video), "sha256": h, "fecha": NOW(), "resultado": "PASS" if passed else "FAIL", "reglas": res,
           "duracion": round(p["dur"], 2), "lufs": I}
    hist = out / f"{sb.get('id')}.json"
    log = json.loads(hist.read_text()) if hist.exists() else []
    log.append(rec)
    hist.write_text(json.dumps(log, ensure_ascii=False, indent=1))
    for r in res:
        print(("OK  " if r["ok"] else "FAIL") + f" {r['regla']}: {r['detalle']}")
    print("GATE PASS" if passed else "GATE FAIL")
    return 0 if passed else 1


def record(video, plataforma, post_id, pieza):
    d = ROOT / "data/posts"; d.mkdir(parents=True, exist_ok=True)
    sb = {}
    f = d / f"{pieza}__{plataforma}.json"
    if f.exists():
        print("ya registrado", f); return 1
    qc = json.loads((ROOT / f"data/qc/{pieza}.json").read_text())[-1]
    if qc["resultado"] != "PASS":
        print("el último control no es PASS: no se registra"); return 1
    meta_p = ROOT / f"media/{pieza}/meta.json"
    meta = json.loads(meta_p.read_text()) if meta_p.exists() else {}
    sbp = ROOT / f"media/{pieza}/storyboard.json"
    sb = json.loads(sbp.read_text()) if sbp.exists() else {}
    f.write_text(json.dumps({"id": pieza, "plataforma": plataforma, "post_id": post_id, "sha256": qc["sha256"], "registrado": NOW(),
                             "formato": sb.get("formato"), "tema": sb.get("tema"), "categoria": meta.get("categoria"),
                             "titulo": meta.get("titulo"), "duracion": qc["duracion"], "idea": meta.get("idea")}, ensure_ascii=False, indent=1))
    print("registrado", f)
    return 0


if __name__ == "__main__":
    cmd = sys.argv[1]
    sys.exit(check(*sys.argv[2:5]) if cmd == "check" else record(*sys.argv[2:6]))
