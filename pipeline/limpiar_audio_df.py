#!/usr/bin/env python3
"""Limpieza profesional de la voz de un video ya producido (¿Y SI...?, pedido de Felipe 05/12 19:16).

Solo cambia la pista de audio. Pasos por video:
 1. Decodifica la mezcla original (48 kHz, estéreo).
 2. Ubica y RESTA los efectos (whoosh, pop) con pipeline/efectos_fit.py -> queda solo la voz.
 3. Limpia la voz con DeepFilterNet3 (supresor neuronal de ruido a 48 kHz, libre y gratis) en dos
    variantes (sin límite y con límite de atenuación) y elige la mejor por DNSMOS sin bajar la calidad
    de la señal de voz (SIG).
 4. Vuelve a SUMAR los efectos tal cual estaban (no se tocan).
 5. Iguala la sonoridad integrada del original (ganancia lineal; pico real <= -1 dBTP).
 6. Remux: pista de video copiada bit a bit, AAC a igual o mayor tasa que el original.
 7. Verificación: DNSMOS antes/después (SIG = voz, BAK = fondo, OVRL = total), ruido entre palabras,
    cambio de espectro de la voz, transcripción con Whisper antes/después, duración y cuadros iguales.
Uso: limpiar_audio_df.py <original.mp4> <storyboard.json> <salida.mp4> <informe.json> [--quitar-whoosh]

--quitar-whoosh (correo de Felipe 06/12 13:36: "elimina los woosh"): el original SÍ tiene whoosh (piezas renderizadas
antes del 06/12). Se restan y en el paso 4 solo se reponen los pop. Un whoosh que no aparece no frena el proceso (no hay
nada que quitar ahí) y queda en el informe. Verificación extra: se busca whoosh en TODA la mezcla final
("whoosh_restantes" = puntos donde el molde del whoosh explica >= 30 % de la energía; debe ser 0).
"""
import json, subprocess, sys, tempfile, hashlib
from pathlib import Path
import numpy as np, soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
import efectos_fit as ef

SR = 48000
ROOT = Path(__file__).resolve().parent.parent


def sh(*a, **k):
    return subprocess.run(a, capture_output=True, text=True, check=True, **k)


def probe(v):
    j = json.loads(sh("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(v)).stdout)
    a = next(s for s in j["streams"] if s["codec_type"] == "audio")
    vi = next(s for s in j["streams"] if s["codec_type"] == "video")
    return {"dur": float(j["format"]["duration"]), "a_br": int(a.get("bit_rate", 128000)),
            "frames": int(vi.get("nb_frames", 0)), "fps": vi.get("r_frame_rate")}


def md5_video(v):
    return sh("ffmpeg", "-v", "error", "-i", str(v), "-map", "0:v", "-c", "copy", "-f", "md5", "-").stdout.strip()


def lufs_tp(wav):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(wav), "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True)
    t = r.stderr
    I = float(t.split("I:")[-1].split("LUFS")[0])
    tp = float(t.split("Peak:")[-1].split("dBFS")[0])
    return I, tp


# ---------- DeepFilterNet ----------
_DF = None


def df_enhance(x, lim):
    global _DF
    import torch
    from df.enhance import enhance, init_df
    if _DF is None:
        _DF = init_df(log_level="ERROR")
    model, st, _ = _DF
    out = np.zeros_like(x)
    for c in range(x.shape[1]):
        t = torch.from_numpy(x[:, c].astype(np.float32))[None]
        y = enhance(model, st, t, atten_lim_db=lim)
        out[:, c] = y[0].numpy()[: len(x)]
    return out


def compuerta_residual(y, fuerza=1.5, piso_db=-15.0, pct=15, f_min=1000):
    """Segunda etapa (Felipe 09/12/2026: "no estás limpiando los audios... ese zumbido de atrás").
    El soplido de Chatterbox va pegado DENTRO de cada frase (entre frases hay silencio digital), así que se estima
    con estadística de mínimos: por cada banda, el percentil `pct` de la energía en los cuadros con señal
    (los huecos entre sílabas y palabras). Resta espectral tipo Wiener con ganancia suavizada en tiempo y
    frecuencia y piso (nunca silencia del todo, evita el sonido "metálico"), solo desde f_min hacia arriba,
    donde está el soplido. La voz grave/media no se toca. Estéreo: cada canal con su propia estimación."""
    from scipy.signal import stft, istft
    from scipy.ndimage import uniform_filter1d
    n, h = 1024, 256
    out = np.zeros_like(y)
    for c in range(y.shape[1]):
        f, _, Y = stft(y[:, c], SR, nperseg=n, noverlap=n - h)
        P = np.abs(Y) ** 2
        act = P.sum(0) > 1e-12
        if act.sum() < 50:
            out[:, c] = y[:, c]
            continue
        N = np.percentile(P[:, act], pct, axis=1, keepdims=True)
        Ps = uniform_filter1d(P, 3, axis=1)
        G = np.clip(1 - fuerza * N / (Ps + 1e-20), 10 ** (piso_db / 20), 1)
        G = uniform_filter1d(uniform_filter1d(G, 3, axis=0), 3, axis=1)
        G[f < f_min] = 1.0
        _, z = istft(Y * G, SR, nperseg=n, noverlap=n - h)
        z = z[: len(y)]
        out[: len(z), c] = z
    return out


# ---------- medidas ----------
def dnsmos(mono48):
    """DNSMOS P.835 (Microsoft) en tramos de 10 s con voz. Devuelve medias de SIG/BAK/OVRL."""
    from speechmos import dnsmos as D
    import librosa
    y = librosa.resample(mono48.astype(np.float32), orig_sr=SR, target_sr=16000)
    res = []
    L = 16000 * 10
    for i in range(0, max(1, len(y) - L // 2), L):
        seg = y[i:i + L]
        if len(seg) < 16000 * 3 or np.sqrt(np.mean(seg ** 2)) < 1e-3:
            continue
        seg = seg / (np.abs(seg).max() + 1e-9) * 0.9
        r = D.run(seg, sr=16000)
        res.append((r["sig_mos"], r["bak_mos"], r["ovrl_mos"]))
    a = np.array(res)
    return {"SIG": round(float(a[:, 0].mean()), 3), "BAK": round(float(a[:, 1].mean()), 3),
            "OVRL": round(float(a[:, 2].mean()), 3), "tramos": len(a)}


def espectro_voz(mono, ref):
    """Energía media por banda en cuadros con voz (definidos sobre ref)."""
    n, h = 2048, 1024
    m = (len(ref) - n) // h
    idx = np.arange(n)[None] + h * np.arange(m)[:, None]
    win = np.hanning(n)
    R = np.abs(np.fft.rfft(ref[idx] * win, axis=1)) ** 2
    X = np.abs(np.fft.rfft(mono[idx] * win, axis=1)) ** 2
    f = np.fft.rfftfreq(n, 1 / SR)
    lv = 10 * np.log10(R.sum(1) + 1e-20)
    voz = lv > np.percentile(lv[lv > -120], 60)
    bandas = [(80, 300), (300, 1000), (1000, 3000), (3000, 6000), (6000, 10000), (10000, 16000)]
    return {f"{a}-{b}Hz": round(float(10 * np.log10(X[voz][:, (f >= a) & (f < b)].sum(1).mean() + 1e-20)), 2) for a, b in bandas}, X, voz, f


def ruido_entre_palabras(mono, ref):
    """Nivel del soplido en los huecos DENTRO de las frases: cuadros de 20 ms con señal pero > 30 dB bajo la voz,
    medido sobre 2-12 kHz (donde está el soplido y la voz casi no tiene energía en esos huecos)."""
    w = 960
    m = len(ref) // w
    R = ref[: m * w].reshape(m, w)
    X = mono[: m * w].reshape(m, w)
    er = 10 * np.log10((R ** 2).mean(1) + 1e-20)
    act = er > -90
    p90 = np.percentile(er[act], 90)
    g = act & (er < p90 - 30)
    win = np.hanning(w)
    f = np.fft.rfftfreq(w, 1 / SR)
    k = (f >= 2000) & (f < 12000)
    PX = (np.abs(np.fft.rfft(X[g] * win, axis=1)) ** 2)[:, k].sum(1)
    return round(float(10 * np.log10(PX.mean() + 1e-20)), 1), int(g.sum())


def transcribir(mono48, modelo):
    import librosa
    y = librosa.resample(mono48.astype(np.float32), orig_sr=SR, target_sr=16000)
    segs, _ = modelo.transcribe(y, language="es", beam_size=5, vad_filter=False, condition_on_previous_text=False)
    return " ".join(s.text.strip() for s in segs)


def palabras_distintas(a, b):
    import difflib, re
    na = re.findall(r"\w+", a.lower()); nb = re.findall(r"\w+", b.lower())
    sm = difflib.SequenceMatcher(None, na, nb)
    return round(1 - sm.ratio(), 4), len(na), len(nb)


def whoosh_restantes(mezcla, sfx_dir, umbral=0.3):
    """Busca el molde del whoosh en toda la mezcla (pasos de 10 ms). Devuelve los tiempos (s) donde explica >= umbral."""
    w = ef.cargar(f"{sfx_dir}/whoosh.wav", 2)[: int(round(14 / ef.FPS * SR))]
    L = len(w); ww = (w * w).sum() + 1e-20
    hall = []
    for a in range(0, len(mezcla) - L, SR // 100):
        seg = mezcla[a:a + L]; e = (seg * seg).sum()
        if e < 1e-9:
            continue
        g = (seg * w).sum() / ww
        expl = 1 - ((seg - g * w) ** 2).sum() / e
        if g > 0 and expl >= umbral:
            hall.append(round(a / SR, 2))
    return hall


def residuo_whoosh(mezcla, ev, sfx_dir):
    """En cada whoosh que se quitó, cuánto del molde queda en la mezcla final (ganancia ajustada / ganancia original, %).
    0 % = no queda nada; la voz o la música de fondo dan unos pocos % de ruido de medida."""
    w = ef.cargar(f"{sfx_dir}/whoosh.wav", 2)[: int(round(14 / ef.FPS * SR))]
    L = len(w); ww = (w * w).sum() + 1e-20; peor = 0.0
    for e in ev:
        if e["efecto"] != "whoosh" or e.get("no_encontrado"):
            continue
        a = e["muestra"]
        g = max((abs((mezcla[b:b + L] * w).sum() / ww) for b in range(max(0, a - 48), a + 49) if b + L <= len(mezcla)), default=0)
        peor = max(peor, g / abs(e["ganancia"]))
    return round(100 * peor, 1)


def main(src, sb_path, dst, informe, *opciones):
    src, dst = Path(src), Path(dst)
    quitar_w = "--quitar-whoosh" in opciones
    sb = json.load(open(sb_path))
    info = probe(src)
    x = ef.cargar(src, 2)
    N = len(x)
    if quitar_w:
        efectos, ev, solo_w = ef.estimar(x, sb, ROOT / "render/public/sfx", whoosh=True, tolerante=True)
    else:
        efectos, ev, solo_w = ef.estimar(x, sb, ROOT / "render/public/sfx")
    voz = x - efectos
    repuestos = efectos - solo_w if quitar_w else efectos   # lo que vuelve a la mezcla (sin whoosh si se quitan)

    variantes = {}
    for lim in (None, 30):
        y = df_enhance(voz, lim)
        variantes["sin_limite" if lim is None else f"limite_{lim}dB"] = y
    ref_mono = voz.mean(1)
    # Limpieza reforzada (Felipe, correo 09/12/2026 19:50 ART): desde S014 DeepFilterNet solo bajaba el soplido 1,5-2,9 dB,
    # el control (>= 3 dB, sin cambios) la rechazaba y salía el audio original. Variantes extra: doble pasada de
    # DeepFilterNet y compuerta residual (estadística de mínimos) sobre el soplido que queda dentro de las frases.
    variantes["doble_pasada"] = df_enhance(variantes["sin_limite"], None)
    # Parámetros medidos en S019 (09/12): p30/f2,5 -> soplido -4,2 dB con SIG y OVRL mejores que el original.
    variantes["df_compuerta_p30_f2.5"] = compuerta_residual(variantes["sin_limite"], fuerza=2.5, pct=30)
    for fz in (2.5, 4.0):
        variantes[f"doble_compuerta_p30_f{fz}"] = compuerta_residual(variantes["doble_pasada"], fuerza=fz, pct=30)
    mos_antes = dnsmos(ref_mono)
    r_antes, _ = ruido_entre_palabras(ref_mono, ref_mono)
    medidas = {}
    for k, y in variantes.items():
        medidas[k] = dnsmos(y.mean(1))
        medidas[k]["soplido_reduccion_db"] = round(r_antes - ruido_entre_palabras(y.mean(1), ref_mono)[0], 1)
    # Elegir: primero las que cumplen lo que exige el control de produce.py (soplido >= 3,3 dB, margen por el AAC;
    # SIG sin bajar más de 0,05; OVRL sin bajar) y, entre ellas, la de mayor OVRL. Si ninguna cumple, la de mayor
    # OVRL sin bajar SIG (el control la rechazará y quedará el original, como antes).
    cumple = [k for k in variantes if medidas[k]["soplido_reduccion_db"] >= 3.3
              and medidas[k]["SIG"] >= mos_antes["SIG"] - 0.05 and medidas[k]["OVRL"] >= mos_antes["OVRL"]]
    ok = cumple or [k for k in variantes if medidas[k]["SIG"] >= mos_antes["SIG"] - 0.05] or list(variantes)
    elegida = max(ok, key=lambda k: (medidas[k]["OVRL"], medidas[k]["soplido_reduccion_db"]))
    yv = variantes[elegida]

    mezcla = yv + repuestos
    tmp = Path(tempfile.mkdtemp())
    sf.write(tmp / "orig.wav", x, SR, subtype="FLOAT")
    sf.write(tmp / "nuevo.wav", mezcla, SR, subtype="FLOAT")
    I0, tp0 = lufs_tp(tmp / "orig.wav")
    I1, tp1 = lufs_tp(tmp / "nuevo.wav")
    g = I0 - I1
    if tp1 + g > -1.2:
        g = -1.2 - tp1
    mezcla = mezcla * 10 ** (g / 20)
    sf.write(tmp / "final.wav", mezcla, SR, subtype="FLOAT")
    I2, tp2 = lufs_tp(tmp / "final.wav")

    # Remux: video copiado, AAC >= tasa original (largos: tope de 95 MB por GitHub)
    br = max(info["a_br"], 192000)
    vsize = src.stat().st_size - info["a_br"] / 8 * info["dur"]
    if (vsize + br / 8 * info["dur"]) / 1e6 > 95:
        br = info["a_br"]
    sh("ffmpeg", "-v", "error", "-y", "-i", str(src), "-i", str(tmp / "final.wav"), "-map", "0:v", "-map", "1:a",
       "-c:v", "copy", "-c:a", "aac", "-b:a", str(br), "-ar", str(SR), "-movflags", "+faststart", str(dst))
    info2 = probe(dst)

    # ----- verificación sobre el archivo FINAL (decodificado del MP4, como lo oirá la gente) -----
    xf = ef.cargar(dst, 2)[:N]
    if len(xf) < N:
        xf = np.vstack([xf, np.zeros((N - len(xf), 2))])
    vf = xf - repuestos * 10 ** (g / 20)
    mos_desp = dnsmos(vf.mean(1))
    esp0, X0, vz, f = espectro_voz(ref_mono, ref_mono)
    esp1, X1, _, _ = espectro_voz(vf.mean(1) * 10 ** (-g / 20), ref_mono)
    r0, nhu = ruido_entre_palabras(ref_mono, ref_mono)
    r1, _ = ruido_entre_palabras(vf.mean(1) * 10 ** (-g / 20), ref_mono)
    # ¿lo que se quitó es ruido o voz? correlación espectral de lo quitado con la voz
    quitado = ref_mono - vf.mean(1) * 10 ** (-g / 20)
    _, XQ, _, _ = espectro_voz(quitado, ref_mono)
    sv = 10 * np.log10(X0[vz].mean(0) + 1e-20); sq = 10 * np.log10(XQ[vz].mean(0) + 1e-20)
    band = (f > 100) & (f < 8000)
    corr = float(np.corrcoef(sv[band], sq[band])[0, 1])
    nivel_quitado = float(10 * np.log10(XQ[vz].sum(1).mean() / X0[vz].sum(1).mean()))

    tr = {}
    try:
        from faster_whisper import WhisperModel
        wm = WhisperModel("small", device="cpu", compute_type="int8")
        t0 = transcribir(ref_mono, wm); t1 = transcribir(vf.mean(1), wm)
        dif, n0, n1 = palabras_distintas(t0, t1)
        tr = {"palabras_antes": n0, "palabras_despues": n1, "diferencia": dif, "antes": t0[:400], "despues": t1[:400]}
    except Exception as e:  # noqa
        tr = {"error": str(e)[:200]}

    rep = {
        "pieza": sb.get("id"), "variante_elegida": elegida,
        "dnsmos_antes": mos_antes, "dnsmos_variantes": medidas, "dnsmos_final": mos_desp,
        "soplido_entre_palabras_2_12kHz_db_relativo": {"antes": r0, "despues": r1, "reduccion_db": round(r0 - r1, 1), "cuadros": nhu},
        "voz_por_banda_dbfs": {"antes": esp0, "despues": esp1,
                                "cambio_db": {k: round(esp1[k] - esp0[k], 2) for k in esp0}},
        "quitado": {"nivel_relativo_a_voz_db": round(nivel_quitado, 1), "correlacion_con_espectro_de_voz": round(corr, 3)},
        "whisper": tr,
        "sonoridad": {"original_lufs": round(I0, 2), "original_tp": round(tp0, 2), "final_lufs": round(I2, 2), "final_tp": round(tp2, 2)},
        "efectos": {"whoosh": sum(e["efecto"] == "whoosh" for e in ev), "pop": sum(e["efecto"] == "pop" for e in ev),
                    "whoosh_energia_explicada_min": min([e["energia_explicada"] for e in ev if e["efecto"] == "whoosh" and not e.get("no_encontrado")] or [1]),
                    "pops_que_bajan_energia_al_restar": sum(e.get("reduccion_db_al_restar", 0) > 0 for e in ev if e["efecto"] == "pop"),
                    "deriva_max_ms": max([abs(e.get("desvio_ms", 0)) for e in ev] or [0]),
                    "whoosh_quitados": quitar_w,
                    "whoosh_no_encontrados": [e["t"] for e in ev if e["efecto"] == "whoosh" and e.get("no_encontrado")],
                    "whoosh_restantes_antes": whoosh_restantes(x, ROOT / "render/public/sfx") if quitar_w else None,
                    "whoosh_restantes_despues": whoosh_restantes(xf, ROOT / "render/public/sfx") if quitar_w else None,
                    "whoosh_residuo_max_pct": residuo_whoosh(xf * 10 ** (-g / 20), ev, ROOT / "render/public/sfx") if quitar_w else None},
        "formato": {"duracion_antes": info["dur"], "duracion_despues": info2["dur"], "cuadros_antes": info["frames"],
                    "cuadros_despues": info2["frames"], "aac_kbps_antes": info["a_br"] // 1000, "aac_kbps_despues": info2["a_br"] // 1000,
                    "video_md5_igual": md5_video(src) == md5_video(dst)},
    }
    json.dump(rep, open(informe, "w"), ensure_ascii=False, indent=1)
    # muestras para escuchar (12 s desde el segundo 3) y espectrogramas
    for nombre, v in (("antes", src), ("despues", dst)):
        sh("ffmpeg", "-v", "error", "-y", "-ss", "3", "-t", "12", "-i", str(v), "-vn", "-b:a", "192k",
           str(Path(informe).parent / f"{sb.get('id')}_{nombre}.mp3"))
        sh("ffmpeg", "-v", "error", "-y", "-ss", "3", "-t", "6", "-i", str(v), "-lavfi",
           "aformat=channel_layouts=mono,showspectrumpic=s=1200x400:legend=1:scale=log:stop=16000", str(tmp / f"{nombre}.png"))
    sh("ffmpeg", "-v", "error", "-y", "-i", str(tmp / "antes.png"), "-i", str(tmp / "despues.png"), "-filter_complex", "vstack",
       "-q:v", "3", str(Path(informe).parent / f"{sb.get('id')}_espectro_antes_despues.jpg"))
    print(json.dumps({k: rep[k] for k in ("pieza", "variante_elegida", "dnsmos_antes", "dnsmos_final", "soplido_entre_palabras_2_12kHz_db_relativo")}, ensure_ascii=False))


if __name__ == "__main__":
    main(*sys.argv[1:])
