#!/usr/bin/env python3
"""Orquestador de producción (corre en GitHub Actions).

Pedido jobs/produce/<ID>.json: {"id": "L001", "piezas": ["L001", "S001", "S002"], "estado": "pendiente", "intentos": 0}
Cada pieza vive en media/<pieza>/ con storyboard.json (lo escribe el Guionista) y meta.json (título, descripción, etc.).
Pasos por pieza: voz -> duraciones -> render -> miniatura -> control de calidad -> release p-<pieza>.
Límite de reintentos: 2 por pedido (regla de automatizaciones). Nunca publica: solo deja el video listo.
"""
import json, os, pathlib, re, subprocess, sys, time, traceback, datetime

ROOT = pathlib.Path(__file__).resolve().parents[1]
REPO = os.environ.get("GITHUB_REPOSITORY", "felipin612/ysi-.")
now = lambda: datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).isoformat(timespec="seconds")
MAX_INTENTOS = 2
# 09/12: P020/L007 (114 escenas) superó el tope de 5 h de Actions (voz 3 h 23 min + Blender + render) y se perdió todo.
# Ahora: la voz se guarda por frase y en el release voz-<ID> (se reanuda en la próxima ejecución), y si se acaba el
# tiempo la pieza se PAUSA (vuelve a "pendiente" sin gastar un intento) y la ejecución siguiente se dispara sola.
T_INICIO = time.time()
TTS_LIMITE_MIN = 190      # minutos desde el inicio de produce.py: después de esto la voz se pausa (deja ~1 h 45 min para 3D + render)
NUEVA_PIEZA_LIMITE_MIN = 170   # no se empieza una pieza nueva pasado este tiempo
CONTINUAR = ROOT / "out/_continuar"


class Pausa(Exception):
    pass


def restaurar_voz(pieza):
    """Trae del release voz-<pieza> las frases ya generadas en una ejecución anterior (si existen)."""
    tmp = ROOT / f"out/_vozcache_{pieza}"
    tmp.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(["gh", "release", "download", f"voz-{pieza}", "-p", "voz.tgz", "-D", str(tmp), "--clobber", "-R", REPO],
                       cwd=ROOT, capture_output=True, text=True)
    if r.returncode == 0 and (tmp / "voz.tgz").exists():
        subprocess.run(["tar", "xzf", str(tmp / "voz.tgz"), "-C", str(ROOT)], cwd=ROOT)
        print(f"[voz] caché voz-{pieza} restaurada", flush=True)


def guardar_voz(pieza):
    """Sube las frases generadas (wav + _parcial.json) al release voz-<pieza>. Nunca frena la pieza."""
    d = ROOT / f"media/{pieza}/voz"
    if not (d / "_parcial.json").exists():
        return
    tgz = ROOT / f"out/voz_{pieza}.tgz"
    tgz.parent.mkdir(exist_ok=True)
    subprocess.run(["tar", "czf", str(tgz), "-C", str(ROOT), f"media/{pieza}/voz"], cwd=ROOT)
    tag = f"voz-{pieza}"
    if subprocess.run(["gh", "release", "view", tag, "-R", REPO], cwd=ROOT, capture_output=True).returncode != 0:
        subprocess.run(["gh", "release", "create", tag, "-R", REPO, "--title", f"Voz {pieza} (caché de producción)",
                        "--notes", "Frases de voz ya generadas: la producción las reutiliza si se repite o se reanuda el pedido.",
                        "--latest=false"], cwd=ROOT, capture_output=True)
    up = tgz.parent / f"_subir_{pieza}"; up.mkdir(exist_ok=True)
    subprocess.run(["cp", str(tgz), str(up / "voz.tgz")])
    r = subprocess.run(["gh", "release", "upload", tag, str(up / "voz.tgz"), "--clobber", "-R", REPO], cwd=ROOT, capture_output=True, text=True)
    print(f"[voz] caché voz-{pieza} {'guardada' if r.returncode == 0 else 'NO guardada: ' + r.stderr[:200]}", flush=True)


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


PORTADA_CUADROS = 2  # cuadros fijos de portada al inicio del video (2/30 s ≈ 0,07 s: el espectador no lo nota)


def spec_portada(meta, sb):
    """Diseño de la portada: meta['miniatura'] si existe; si no, el gancho del storyboard."""
    spec = meta.get("miniatura")
    if not spec:
        g = sb["escenas"][0]
        spec = {k: g[k] for k in ("texto", "etiqueta", "numero", "pose", "objeto_grande", "iconos", "color", "escenario") if g.get(k)}
        spec.setdefault("texto", meta.get("titulo", ""))
    return spec


def portada(pieza, meta, sb):
    """Portada en el formato del video (9:16 o 16:9). Orden de Felipe 03/12 (correo): cada video lleva portada propia.
    Se graba como primeros cuadros del MP4, así TikTok/Instagram la usan con thumbnailOffset 0."""
    spec = spec_portada(meta, sb)
    psb = {"id": f"{pieza}_portada", "tema": meta.get("tema_miniatura", spec.get("tema", sb.get("tema", "flat"))),
           "formato": sb.get("formato", "16:9"), "subtitulos": False, "sfx": False, "musica_auto": False,
           "escenas": [dict(spec, tipo="miniatura", dur=2)]}
    p = ROOT / f"media/{pieza}/portada_sb.json"
    p.write_text(json.dumps(psb, ensure_ascii=False))
    png = ROOT / f"out/{pieza}_portada.png"
    run("node", "render.mjs", str(p), "x", f"--still={png}@0", cwd=ROOT / "render")
    jpg = png.with_suffix(".jpg")
    run("ffmpeg", "-loglevel", "error", "-y", "-i", str(png), "-q:v", "2", str(jpg))
    return png, jpg


def anteponer_portada(mp4, png, cuadros=PORTADA_CUADROS):
    """Pone la portada como primeros `cuadros` del video (con silencio del mismo largo) y reemplaza el MP4."""
    pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(mp4)], capture_output=True, text=True).stdout)
    v = next(s for s in pr["streams"] if s["codec_type"] == "video")
    a = next(s for s in pr["streams"] if s["codec_type"] == "audio")
    w, h, sr = v["width"], v["height"], a["sample_rate"]
    tmp = mp4.with_name(mp4.stem + "_cp.mp4")
    seg = cuadros / 30
    fc = (f"[0:v]scale={w}:{h},setsar=1,fps=30,format=yuv420p,trim=end_frame={cuadros},setpts=PTS-STARTPTS[pv];"
          f"[1:a]atrim=0:{seg:.4f},asetpts=PTS-STARTPTS[pa];[2:v]setsar=1,format=yuv420p[mv];"
          f"[pv][pa][mv][2:a]concat=n=2:v=1:a=1[v][a]")
    run("ffmpeg", "-loglevel", "error", "-y", "-loop", "1", "-framerate", "30", "-i", str(png),
        "-f", "lavfi", "-i", f"anullsrc=r={sr}:cl=stereo", "-i", str(mp4), "-filter_complex", fc,
        "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-r", "30",
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(tmp))
    tmp.replace(mp4)


MAX_MB = 95  # GitHub rechaza archivos > 100 MB en un push (P008/L003 pesaba 153 MB y falló 2 veces) y Windsor upload_video admite ≤ 100 MB


def ajustar_peso(mp4, max_mb=MAX_MB):
    """Si el MP4 pasa de max_mb, lo recodifica en dos pasadas a la tasa justa para quedar debajo (misma resolución, 30 fps, AAC 128k)."""
    size = mp4.stat().st_size
    if size <= max_mb * 1024 * 1024:
        return
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp4)],
                               capture_output=True, text=True).stdout.strip())
    total_k = max_mb * 8 * 1024 * 1024 * 0.95 / dur / 1000
    v_k = int(total_k - 128)
    print(f"[peso] {mp4.name}: {size / 1048576:.0f} MB > {max_mb} MB -> video {v_k} kb/s (2 pasadas)", flush=True)
    tmp = mp4.with_name(mp4.stem + "_w.mp4")
    log = str(mp4.with_name(mp4.stem + "_2pass"))
    run("ffmpeg", "-loglevel", "error", "-y", "-i", str(mp4), "-c:v", "libx264", "-preset", "medium", "-b:v", f"{v_k}k",
        "-pass", "1", "-passlogfile", log, "-an", "-f", "mp4", "/dev/null")
    run("ffmpeg", "-loglevel", "error", "-y", "-i", str(mp4), "-c:v", "libx264", "-preset", "medium", "-b:v", f"{v_k}k",
        "-maxrate", f"{int(v_k * 1.5)}k", "-bufsize", f"{v_k * 2}k", "-pass", "2", "-passlogfile", log, "-r", "30", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(tmp))
    tmp.replace(mp4)
    print(f"[peso] {mp4.name}: ahora {mp4.stat().st_size / 1048576:.0f} MB", flush=True)
    if mp4.stat().st_size > 100 * 1024 * 1024:
        raise RuntimeError(f"{mp4.name} sigue pesando más de 100 MB tras recodificar")


def masterizar_audio(mp4, objetivo=-15.0, pico=-1.5):
    """Normaliza la sonoridad integrada del MP4 final (loudnorm en 2 pasadas, video copiado sin recodificar).
    Motivo (04/12, P010/S009): con la voz Charon la mezcla final quedó en -18.8 LUFS y R04 exige -18..-12;
    la normalización por frase de tts.py no garantiza la sonoridad del video completo (música, silencios, portada)."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(mp4), "-af",
                        f"loudnorm=I={objetivo}:TP={pico}:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr)
    if not m:
        print(f"[master] {mp4.name}: no se pudo medir la sonoridad; se deja como está", flush=True)
        return
    j = json.loads(m.group(0))
    print(f"[master] {mp4.name}: {j['input_i']} LUFS, pico {j['input_tp']} dBTP -> {objetivo} LUFS", flush=True)
    af = (f"loudnorm=I={objetivo}:TP={pico}:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
          f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    sr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=sample_rate",
                                    "-of", "json", str(mp4)], capture_output=True, text=True).stdout)["streams"][0]["sample_rate"]
    tmp = mp4.with_name(mp4.stem + "_m.mp4")
    run("ffmpeg", "-loglevel", "error", "-y", "-i", str(mp4), "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy",
        "-af", af, "-ar", str(sr), "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(tmp))
    tmp.replace(mp4)


# Blender (orden de Felipe 05/12): escenas con "fondo3d" o tipo "escena3d" llevan un clip 3D renderizado con
# pipeline/blender3d.py. Tope de segundos 3D por pieza para no pasar el tiempo de Actions (medido en Actions: ~12 s de máquina por segundo de clip 3D).
MAX_3D_S = {"16:9": 120, "9:16": 30}


def fondos_3d(pieza, sbp):
    sb = json.loads(sbp.read_text())
    fmt = sb.get("formato", "16:9")
    tope, usado, hechos = MAX_3D_S.get(fmt, 60), 0.0, 0
    for i, s in enumerate(sb["escenas"]):
        preset = s.get("fondo3d") or ("auto" if s.get("tipo") == "escena3d" else None)
        if not preset:
            continue
        if preset == "auto":
            preset = s.get("escenario") or sb.get("escenario") or "planeta"
        dur = float(s.get("dur", 4))
        if usado + dur > tope:
            print(f"3D: tope de {tope}s alcanzado; escena {s.get('id', i)} queda con fondo plano", flush=True)
            s.pop("fondo3d_src", None)
            continue
        rel = f"3d/{pieza}/{s.get('id', f's{i:02d}')}.mp4"
        out = ROOT / "render/public" / rel
        try:
            r = run(os.environ.get("BLENDER_PY", sys.executable), "pipeline/blender3d.py", preset, s.get("tema3d") or {"neon": "noche", "rayosx": "noche", "ocaso": "noche", "archivo": "stickman"}.get(sb.get("tema", "flat"), sb.get("tema", "flat")), fmt,
                    f"{dur + 0.5:.2f}", str(out), f"--semilla={i + 1}", check=False).returncode
        except OSError:
            r = 1
        if r == 0 and out.exists():
            s["fondo3d_src"], usado, hechos = rel, usado + dur, hechos + 1
        else:  # nunca frena la pieza: si Blender falla, la escena usa el fondo plano
            s.pop("fondo3d_src", None)
            state("event", "aviso", "animacion", f"{pieza}: Blender falló en la escena {s.get('id', i)} ({preset})", "Queda con fondo plano; revisar el log de Actions")
    sbp.write_text(json.dumps(sb, ensure_ascii=False, indent=1))
    if hechos:
        state("set", "animacion", "completado", f"{pieza}: {hechos} escenas 3D con Blender ({usado:.0f}s)")


# Limpieza de voz dentro de la producción (Felipe, correo 06/12 00:28: "sí, activalo").
# Misma limpieza v2 que se aplicó a los videos programados (pipeline/limpiar_audio_df.py: resta efectos,
# DeepFilterNet3 sobre la voz, repone efectos, iguala sonoridad, video copiado bit a bit). Corre ANTES del GATE,
# así la pieza limpia pasa el control normal (R08 incluido). Entorno aparte (DF_PY) para no chocar con la voz.
# Solo se acepta si las medidas lo confirman; si no, queda el audio original y se avisa (nunca se frena la pieza).
def limpiar_voz(pieza, mp4, sbp):
    py = os.environ.get("DF_PY")
    if not py or not pathlib.Path(py).exists():
        print(f"[limpieza] {pieza}: sin entorno DeepFilterNet (DF_PY); queda el audio original", flush=True)
        state("event", "aviso", "voz", f"{pieza}: no se limpió el audio (falta el entorno DeepFilterNet)", "Revisar el paso 'DeepFilterNet' de produce.yml")
        return False
    out = mp4.with_name(mp4.stem + "_limpio.mp4")
    inf = mp4.with_name(mp4.stem + "_audio.json")
    r = subprocess.run([py, "pipeline/limpiar_audio_df.py", str(mp4), str(sbp), str(out), str(inf)], cwd=ROOT)
    motivo = None
    if r.returncode != 0 or not inf.exists() or not out.exists():
        motivo = f"el proceso terminó con código {r.returncode}"
    else:
        rep = json.loads(inf.read_text())
        red = rep["soplido_entre_palabras_2_12kHz_db_relativo"]["reduccion_db"]
        sig0, sig1 = rep["dnsmos_antes"]["SIG"], rep["dnsmos_final"]["SIG"]
        ovr0, ovr1 = rep["dnsmos_antes"]["OVRL"], rep["dnsmos_final"]["OVRL"]
        dif = rep.get("whisper", {}).get("diferencia")
        fmt = rep["formato"]
        if not fmt["video_md5_igual"]:
            motivo = "la imagen cambió"
        elif abs(fmt["duracion_despues"] - fmt["duracion_antes"]) > 0.2:
            motivo = "cambió la duración"
        elif red < 3:
            motivo = f"el soplido bajó solo {red} dB"
        elif sig1 < sig0 - 0.05 or ovr1 < ovr0:
            motivo = f"DNSMOS no mejoró (SIG {sig0}->{sig1}, OVRL {ovr0}->{ovr1})"
        elif dif is None or dif > 0.10:
            motivo = f"Whisper no confirma las mismas palabras (diferencia {dif})"
        rep["aceptada"] = motivo is None
        rep["motivo_rechazo"] = motivo
        (ROOT / "data/qc").mkdir(parents=True, exist_ok=True)
        (ROOT / f"data/qc/{pieza}_audio.json").write_text(json.dumps(rep, ensure_ascii=False, indent=1))
    if motivo:
        print(f"[limpieza] {pieza}: NO se aplica ({motivo}); queda el audio original", flush=True)
        state("event", "aviso", "voz", f"{pieza}: limpieza de audio no aplicada ({motivo})", f"Revisar data/qc/{pieza}_audio.json")
        out.unlink(missing_ok=True)
        return False
    out.replace(mp4)
    print(f"[limpieza] {pieza}: aplicada (soplido -{red} dB, DNSMOS OVRL {ovr0}->{ovr1})", flush=True)
    return True


def renderizar(pieza, sbp, mp4, motor):
    """Imagen del video con el motor pedido. motor2d: 2 intentos y, si falla, Remotion (r019 §5). Devuelve el motor usado."""
    if motor == "motor2d":
        for intento in (1, 2):
            t0 = time.time()
            mp4.unlink(missing_ok=True)
            r = run("node", "motor2d/render.mjs", str(sbp), str(mp4), check=False)
            if r.returncode == 0 and mp4.exists() and mp4.stat().st_size > 100_000:
                print(f"[motor2d] {pieza}: {time.time() - t0:.0f} s de filmación", flush=True)
                return "motor2d"
            print(f"[motor2d] {pieza}: falló el intento {intento} (código {r.returncode})", flush=True)
        state("event", "aviso", "automatizaciones", f"{pieza}: motor2d falló 2 veces; sale con Remotion", "Revisar el log de produce.yml ([página] / [motor2d])")
    if json.loads(pathlib.Path(sbp).read_text()).get("estilo_visual") in ("roblox", "bloques3d"):
        raise RuntimeError(f"{pieza}: el estilo pueblo de bloques solo existe en motor2d; no se reemplaza por Remotion")
    run("node", "render.mjs", str(sbp), str(mp4), cwd=ROOT / "render")
    return "remotion"


def comparar_motores(pieza, sbp, mp4, motor):
    """C001: el mismo storyboard con el otro motor, solo para mirarlos lado a lado (nunca se publica). No frena la pieza."""
    otro = "remotion" if motor == "motor2d" else "motor2d"
    b, hoja = ROOT / f"out/{pieza}_{otro}.mp4", ROOT / f"out/{pieza}_comparacion.jpg"
    try:
        if otro == "remotion":
            run("node", "render.mjs", str(sbp), str(b), cwd=ROOT / "render")
        else:
            run("node", "motor2d/render.mjs", str(sbp), str(b))
        dur = json.loads(sbp.read_text())["duracion_total"]
        # Una hoja por motor y después se apilan: un solo filtro con las dos entradas hacía caer ffmpeg en el runner (P038).
        hs = []
        for v in (mp4, b):
            h = v.with_name(v.stem + "_tira.jpg")
            run("ffmpeg", "-loglevel", "error", "-y", "-i", str(v), "-vf", f"fps=1/{max(1.0, dur / 8):.2f},scale=240:-2,tile=8x1", "-frames:v", "1", "-q:v", "4", str(h))
            hs.append(h)
        run("ffmpeg", "-loglevel", "error", "-y", "-i", str(hs[0]), "-i", str(hs[1]), "-filter_complex", "vstack", "-q:v", "4", str(hoja))
        return [b, hoja]
    except Exception as e:
        state("event", "aviso", "animacion", f"{pieza}: no se pudo hacer la comparación de motores ({str(e)[:120]})", "La pieza sigue normal")
        return []


def producir_pieza(pieza):
    d = ROOT / f"media/{pieza}"
    sbp, metap = d / "storyboard.json", d / "meta.json"
    meta = json.loads(metap.read_text())
    state("set", "voz", "trabajando", f"Narración {pieza}", 10)
    run(sys.executable, "pipeline/assemble.py", "tts", str(sbp.relative_to(ROOT)))
    restaurar_voz(pieza)
    env = dict(os.environ, TTS_DEADLINE=str(T_INICIO + TTS_LIMITE_MIN * 60))
    print("$ tts.py", pieza, flush=True)
    r = subprocess.run([sys.executable, "pipeline/tts.py", f"jobs/tts/{pieza}.json"], cwd=ROOT, env=env)
    guardar_voz(pieza)
    if r.returncode == 3:
        raise Pausa(f"voz de {pieza} pausada por tiempo (lo hecho quedó en el release voz-{pieza})")
    if r.returncode != 0:
        raise subprocess.CalledProcessError(r.returncode, "tts.py")
    state("set", "voz", "completado", f"Narración {pieza}")
    run(sys.executable, "pipeline/assemble.py", "dur", str(sbp.relative_to(ROOT)))
    # Crédito obligatorio (CC BY 3.0) si se usaron las voces adicionales basadas en Piper sharvard.
    voice = json.loads((ROOT / "pipeline/voice.json").read_text())
    if any(voice["perfiles"].get(s.get("voz"), {}).get("credito") for s in json.loads(sbp.read_text())["escenas"]) and voice["credito_voces"] not in meta.get("descripcion", ""):
        meta["descripcion"] = meta.get("descripcion", "").rstrip() + "\n\n" + voice["credito_voces"]
        metap.write_text(json.dumps(meta, ensure_ascii=False, indent=1))
    sb = json.loads(sbp.read_text())
    vertical = sb.get("formato") == "9:16"
    first, longest = sb["escenas"][0]["dur"], max(s["dur"] for s in sb["escenas"])
    if first > 5.5 or longest > (6 if vertical else 14):
        largas = [s["id"] for s in sb["escenas"] if s["dur"] > (6 if vertical else 14)]
        raise RuntimeError(f"Ritmo {pieza}: primera escena {first}s (máx 5.5), escenas demasiado largas {largas}. El Guionista debe acortar o dividir esas narraciones.")
    if sb.get("musica_auto", True) and not sb.get("musica"):
        sb["musica"] = "musica/pad_ambar.wav"
        sbp.write_text(json.dumps(sb, ensure_ascii=False, indent=1))
    # Ilustraciones/stickers temáticos que acompañan la narración (orden de Felipe 07/12). Nunca frena la pieza.
    r_ilu = run(sys.executable, "pipeline/ilustraciones.py", str(sbp.relative_to(ROOT)), check=False)
    if r_ilu.returncode != 0:
        state("event", "aviso", "animacion", f"{pieza}: no se pudieron asignar ilustraciones automáticas", "Sale sin stickers automáticos; revisar pipeline/ilustraciones.py")
    # Edición dinámica (orden de Felipe 12/12 20:56 ART): acentos de cámara/subtítulos/SFX desde los tiempos de cada palabra.
    r_rit = run(sys.executable, "pipeline/ritmo.py", str(sbp.relative_to(ROOT)), check=False)
    if r_rit.returncode != 0:
        state("event", "aviso", "editor", f"{pieza}: no se pudo calcular el ritmo de edición", "Sale con la cámara anterior; revisar pipeline/ritmo.py")
    motor = os.environ.get("MOTOR") or sb.get("motor", "remotion")
    if motor != "motor2d":
        fondos_3d(pieza, sbp)
    sb = json.loads(sbp.read_text())
    state("set", "editor", "trabajando", f"Render {pieza} ({sb['duracion_total']:.0f}s)", 40)
    (ROOT / "out").mkdir(exist_ok=True)
    mp4 = ROOT / f"out/{pieza}.mp4"
    motor = renderizar(pieza, sbp, mp4, motor)
    if meta.get("motor") != motor:  # queda el motor REAL (C001: comparar motor2d contra Remotion)
        meta["motor"] = motor
        metap.write_text(json.dumps(meta, ensure_ascii=False, indent=1))
    otro_mp4 = comparar_motores(pieza, sbp, mp4, motor) if sb.get("comparar_motor") else []
    state("set", "editor", "completado", f"Render {pieza} ({motor})")
    state("set", "miniaturas", "trabajando", f"Portada y miniatura {pieza}", 50)
    png, portada_jpg = portada(pieza, meta, sb)
    anteponer_portada(mp4, png)
    ajustar_peso(mp4)
    masterizar_audio(mp4)
    state("set", "voz", "trabajando", f"Limpieza de audio {pieza} (DeepFilterNet3)", 55)
    try:
        limpia = limpiar_voz(pieza, mp4, sbp)
    except Exception as e:  # la limpieza nunca frena una pieza: queda el audio original
        limpia = False
        state("event", "aviso", "voz", f"{pieza}: error en la limpieza de audio ({str(e)[:120]})", "Queda el audio original; revisar el log de produce.yml")
    state("set", "voz", "completado", f"Limpieza de audio {pieza}: {'aplicada' if limpia else 'no aplicada'}")
    # SFX sincronizados (pop de stickers, ding en palabras clave, impacto del gancho, swish suave en los barridos).
    # Van DESPUÉS de la limpieza para no pasar por DeepFilterNet; la imagen no se toca. Nunca frena la pieza.
    try:
        sys.path.insert(0, str(ROOT / "pipeline"))
        import capa_sfx
        (ROOT / "data/qc").mkdir(parents=True, exist_ok=True)
        capa_sfx.aplicar(mp4, json.loads(sbp.read_text()), ROOT / f"data/qc/{pieza}_sfx.json")
    except Exception as e:
        state("event", "aviso", "editor", f"{pieza}: no se pudo mezclar la capa de SFX ({str(e)[:120]})", "Sale sin los SFX nuevos; revisar pipeline/capa_sfx.py")
    jpg = thumbnail(pieza, meta)
    # Estándar de miniaturas (orden de Felipe 10/12): 3 reglas + vista simulada en celular. El resultado lo exige R13 del GATE.
    movil = ROOT / f"out/{pieza}_mini_movil.jpg"
    img_chk = png if sb.get("formato") == "9:16" or not jpg else jpg
    r_mini = run(sys.executable, "pipeline/miniatura_check.py", "imagen", pieza, str(img_chk), str(metap), check=False)
    if r_mini.returncode != 0:
        state("event", "aviso", "miniaturas", f"{pieza}: la miniatura no cumple el estándar (ver data/qc/{pieza}_miniatura.json)",
              "Rediseñar meta.miniatura (idea, 2–3 palabras, protagonista, variedad) y volver a producir")
    state("set", "miniaturas", "completado", f"Portada {pieza} (primer cuadro del video)")
    state("set", "calidad", "trabajando", f"Control de calidad {pieza}", 50)
    r = run(sys.executable, "pipeline/gate.py", "check", str(mp4), str(sbp), str(metap), check=False)
    if r.returncode != 0:
        state("set", "calidad", "con_errores", f"{pieza}: GATE FAIL", 100, f"{pieza} no pasó el control (ver data/qc/{pieza}.json)")
        raise RuntimeError(f"GATE FAIL {pieza}")
    state("set", "calidad", "completado", f"{pieza}: GATE PASS")
    # Hoja de control visual: 12 fotogramas repartidos en el video, para revisar antes de publicar.
    qc_jpg = ROOT / f"out/{pieza}_qc.jpg"
    n = 12
    step = max(1.0, sb["duracion_total"] / n)
    cols = 6 if sb.get("formato") == "9:16" else 4
    run("ffmpeg", "-loglevel", "error", "-y", "-i", str(mp4), "-vf",
        f"fps=1/{step:.2f},scale={'270' if cols == 6 else '480'}:-1,tile={cols}x{-(-n // cols)}", "-frames:v", "1", "-q:v", "4", str(qc_jpg))
    tag = f"p-{pieza}"
    files = [str(mp4), str(qc_jpg), str(portada_jpg)] + ([str(jpg)] if jpg else []) + ([str(movil)] if movil.exists() else [])
    files += [str(f) for f in (mp4.with_name(f"{pieza}_espectro_antes_despues.jpg"), mp4.with_name(f"{pieza}_antes.mp3"), mp4.with_name(f"{pieza}_despues.mp3")) if f.exists()]
    files += [str(f) for f in otro_mp4]
    subprocess.run(["gh", "release", "delete", tag, "-y", "--cleanup-tag", "-R", REPO], cwd=ROOT, capture_output=True)
    run("gh", "release", "create", tag, *files, "-R", REPO, "--title", f"{pieza} · {meta.get('titulo', '')}"[:120],
        "--notes", f"Pieza lista para publicar. Control de calidad: PASS ({now()}).", "--latest=false")
    base = f"https://github.com/{REPO}/releases/download/{tag}/"
    pub = publicar([mp4] + ([jpg] if jpg else []))
    return {"video_url": pub[mp4.name], "miniatura_url": pub.get(jpg.name) if jpg else None,
            "archivo": base + mp4.name, "hoja_control": base + qc_jpg.name, "portada": base + portada_jpg.name,
            "vista_movil": (base + movil.name) if movil.exists() else None,
            "duracion": sb["duracion_total"], "formato": sb.get("formato"), "motor": motor,
            **({"comparacion_motores": base + f"{pieza}_comparacion.jpg"} if otro_mp4 else {})}


def publicar(paths, keep=20):
    """Rama 'publicar': URLs directas (sin redirección) para que Buffer/Windsor descarguen el video.
    Se reescribe como un único commit con los últimos `keep` archivos para que el repo no crezca."""
    wt = pathlib.Path("/tmp/publicar")
    subprocess.run(["git", "fetch", "-q", "origin", "publicar"], cwd=ROOT)
    has = subprocess.run(["git", "rev-parse", "--verify", "-q", "origin/publicar"], cwd=ROOT, capture_output=True).returncode == 0
    if wt.exists():
        subprocess.run(["git", "worktree", "remove", "--force", str(wt)], cwd=ROOT)
    run("git", "worktree", "add", "-f", "--detach", str(wt), "origin/publicar" if has else "HEAD")
    # Tras un checkout todos los archivos tienen la misma fecha: se ordena por pieza (demos primero, luego por número)
    # y NUNCA se borran archivos de piezas con publicaciones programadas en data/posts (Buffer los descarga al publicar).
    protegidas = set()
    for pp in (ROOT / "data/posts").glob("*.json"):
        try:
            d = json.loads(pp.read_text())
            if d.get("estado") != "publicado":
                protegidas.add(d.get("id"))
        except Exception:
            pass
    # También se protegen las piezas de pedidos 'listo' que todavía no tienen ninguna publicación registrada
    # (07/12: S014 y S015 quedaron fuera de la rama al producirse L005 antes de programarlas).
    con_posts = {pp.name.split("__")[0] for pp in (ROOT / "data/posts").glob("*.json")}
    for jp in (ROOT / "jobs/produce").glob("*.json"):
        try:
            job = json.loads(jp.read_text())
            # 08/12: también 'en_proceso'/'pendiente'/'reintentar' — S016 se borró de la rama mientras su propio
            # pedido P017 (S016+S017) seguía en_proceso y luego al publicar L006 en la misma ejecución.
            if job.get("estado") in ("listo", "en_proceso", "pendiente", "reintentar"):
                protegidas.update(pz for pz in job.get("piezas", []) if pz not in con_posts)
        except Exception:
            pass
    nuevos = {p.name for p in paths}
    def orden(p):
        pid = p.name.split("_")[0].split(".")[0]
        return (0 if pid.startswith("D") else 1, int("".join(c for c in pid if c.isdigit()) or 0), pid)
    existing = sorted((p for p in wt.iterdir() if p.is_file() and p.suffix in (".mp4", ".jpg") and p.name not in nuevos), key=orden)
    for p in wt.iterdir():
        if p.name != ".git" and p.suffix not in (".mp4", ".jpg"):
            subprocess.run(["rm", "-rf", str(p)])
    sobran = len(existing) + len(nuevos) - keep
    for p in existing:
        if sobran <= 0:
            break
        if p.name.split("_")[0].split(".")[0] in protegidas:
            continue
        p.unlink(); sobran -= 1
    for p in paths:
        subprocess.run(["cp", str(p), str(wt / p.name)], check=True)
    run("git", "checkout", "-q", "--orphan", "pub-tmp", cwd=wt)
    run("git", "add", "-A", cwd=wt)
    run("git", "-c", "user.name=ysi-productora[bot]", "-c", "user.email=ysi-productora@users.noreply.github.com", "commit", "-qm", f"publicar {now()}", cwd=wt)
    run("git", "push", "-qf", "origin", "pub-tmp:publicar", cwd=wt)
    subprocess.run(["git", "worktree", "remove", "--force", str(wt)], cwd=ROOT)
    subprocess.run(["git", "branch", "-D", "pub-tmp"], cwd=ROOT, capture_output=True)
    return {p.name: f"https://raw.githubusercontent.com/{REPO}/publicar/{p.name}" for p in paths}


def main():
    only = os.environ.get("ONLY_ID") or None
    # 09/12: una ejecución en cola usaba la copia del repo de cuando se disparó y volvió a producir S018/S019 (ya listos
    # en la ejecución anterior), gastando 45 min. Se trae el estado más nuevo de los pedidos antes de empezar.
    r = subprocess.run(["git", "pull", "-q", "--ff-only", "origin", "main"], cwd=ROOT, capture_output=True, text=True)
    print("[produce] repo al día" if r.returncode == 0 else f"[produce] no se pudo actualizar el repo: {r.stderr[:200]}", flush=True)
    CONTINUAR.parent.mkdir(exist_ok=True)
    for jp in sorted((ROOT / "jobs/produce").glob("*.json")):
        job = json.loads(jp.read_text())
        if only and job["id"] != only:
            continue
        if job.get("estado") not in ("pendiente", "reintentar"):
            continue
        if job.get("intentos", 0) >= MAX_INTENTOS:
            job["estado"] = "fallo"; jp.write_text(json.dumps(job, ensure_ascii=False, indent=1)); continue
        if (time.time() - T_INICIO) / 60 > NUEVA_PIEZA_LIMITE_MIN:
            print(f"[produce] {job['id']} queda para la próxima ejecución (tiempo)", flush=True)
            CONTINUAR.write_text(job["id"]); continue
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
        except Pausa as e:
            job["pausas"] = job.get("pausas", 0) + 1
            if job["pausas"] > 3:   # tope: si no avanza, se trata como un fallo normal
                job["estado"] = "reintentar" if job["intentos"] < MAX_INTENTOS else "fallo"
                job["error"] = f"Pausa repetida: {e}"[:500]
                state("event", "error" if job["estado"] == "fallo" else "aviso", "produccion", f"Pedido {job['id']}: más de 3 pausas por tiempo", "Revisar el log de Actions")
                jp.write_text(json.dumps(job, ensure_ascii=False, indent=1)); continue
            job["estado"] = "pendiente"; job["intentos"] -= 1   # una pausa por tiempo no gasta intento
            job["nota_pausa"] = f"{now()}: {e}"
            CONTINUAR.write_text(job["id"])
            state("event", "info", "produccion", f"Pedido {job['id']}: {e}", "Sigue sola en la ejecución siguiente (se dispara al guardar resultados)")
        except Exception as e:
            traceback.print_exc()
            job["estado"] = "reintentar" if job["intentos"] < MAX_INTENTOS else "fallo"
            job["error"] = f"{type(e).__name__}: {e}"[:500]
            state("event", "error" if job["estado"] == "fallo" else "aviso", "produccion",
                  f"Pedido {job['id']} falló (intento {job['intentos']}): {job['error']}",
                  "Se reintenta en la próxima ejecución" if job["estado"] == "reintentar" else "Requiere revisión del Responsable de automatizaciones")
        jp.write_text(json.dumps(job, ensure_ascii=False, indent=1))


def rescatar():
    """Paso 'Guardar resultados' (siempre corre, también si Actions cortó por las 5 h): sube la voz hecha y
    devuelve a la cola los pedidos que quedaron 'en_proceso' (cuenta como intento; con 2 intentos queda 'fallo')."""
    for parcial in ROOT.glob("media/*/voz/_parcial.json"):
        if time.time() - parcial.stat().st_mtime < 6 * 3600:
            guardar_voz(parcial.parent.parent.name)
    for jp in sorted((ROOT / "jobs/produce").glob("*.json")):
        job = json.loads(jp.read_text())
        if job.get("estado") != "en_proceso":
            continue
        job["estado"] = "reintentar" if job.get("intentos", 0) < MAX_INTENTOS else "fallo"
        job["error"] = "Tiempo agotado en Actions (5 h); la voz hecha quedó en el release voz-<ID>"
        jp.write_text(json.dumps(job, ensure_ascii=False, indent=1))
        state("event", "aviso" if job["estado"] == "reintentar" else "error", "produccion", f"Pedido {job['id']}: tiempo agotado en Actions",
              "Se reintenta solo reutilizando la voz" if job["estado"] == "reintentar" else "Requiere revisión del Responsable de automatizaciones")
        if job["estado"] == "reintentar":
            CONTINUAR.parent.mkdir(exist_ok=True); CONTINUAR.write_text(job["id"])


if __name__ == "__main__":
    rescatar() if sys.argv[1:] == ["rescatar"] else main()
