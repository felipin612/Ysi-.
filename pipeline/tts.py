#!/usr/bin/env python3
"""Narración para ¿Y SI...? con verificación automática: ElevenLabs (plan Creator, desde 13/12, si hay clave y cupo) o Chatterbox Multilingual (gratis, CPU).

Uso: python pipeline/tts.py jobs/tts/<archivo>.json
Job: {"out_dir": "media/<ID>/voz", "formato": "16:9", "items": [{"name": "s01", "text": "...", "voz": "narrador", "exaggeration": 0.5}], "done": false}

Cada frase generada se transcribe con Whisper (faster-whisper, gratis, CPU) y se compara con el guion:
- si aparecen muletillas (eh, mm…), palabras repetidas, frases cortadas, pausas largas (> 0,7 s) o texto que no está en el guion, se regenera
  (hasta 3 veces más) y se queda la mejor toma;
- el audio se recorta exactamente al final de la última palabra (elimina balbuceos finales);
- se guardan los tiempos de cada palabra para los subtítulos sincronizados.
Perfiles de voz en pipeline/voice.json ("perfiles"). La firma "motor": "chatterbox-multilingual" la exige R08.
"""
import copy, difflib, json, pathlib, re, subprocess, sys, time, unicodedata

ROOT = pathlib.Path(__file__).resolve().parents[1]
VOICE = json.loads((ROOT / "pipeline/voice.json").read_text())
FILLERS = {"eh", "ehh", "ehhh", "em", "emm", "mm", "mmm", "hm", "hmm", "ah", "ahh", "uh", "um", "mhm"}
UMBRAL = 0.86
PAUSA_MAX = 0.7   # segundos de silencio entre palabras a partir de los cuales la toma se regenera

# 13/12 (Felipe): voces de la biblioteca de ElevenLabs con el plan Creator. Si hay ELEVENLABS_API_KEY y queda cupo del mes,
# la frase se genera en ElevenLabs; si no, con el clon Chatterbox de la muestra pública de la MISMA voz (gratis).
EL = VOICE.get("elevenlabs", {})
USO_P = ROOT / "data/elevenlabs_uso.json"


def perfil(perfiles, pname):
    """Perfil con herencia ("hereda": otro perfil), sobre los valores generales de voice.json."""
    cadena, n = [], pname
    while n in perfiles and n not in cadena:
        cadena.append(n); n = perfiles[n].get("hereda")
    p = dict(VOICE)
    for n in reversed(cadena):
        p.update({k: v for k, v in perfiles[n].items() if k != "hereda"})
    return p


def asegurar_referencia(p):
    ref = p.get("referencia")
    if not ref or (ROOT / ref).exists():
        return
    url = (p.get("elevenlabs") or {}).get("preview_url")
    if url:
        import urllib.request
        (ROOT / ref).parent.mkdir(parents=True, exist_ok=True)
        try:
            urllib.request.urlretrieve(url, ROOT / ref)
            print(f"[tts] referencia descargada (muestra pública): {ref}", flush=True)
        except Exception as e:
            print(f"[tts] no se pudo bajar la muestra de {ref}: {e}", flush=True)


def uso_mes():
    import datetime
    mes = datetime.datetime.utcnow().strftime("%Y-%m")
    try:
        u = json.loads(USO_P.read_text())
    except Exception:
        u = {}
    return u, mes


def reserva_shorts():
    """Créditos que se guardan para los Shorts que faltan en el mes (orden de Felipe 13/12: prioridad a los Shorts).
    Shorts por día × días que quedan (incluido hoy) × créditos por Short (voice.json elevenlabs)."""
    import calendar, datetime
    hoy = datetime.datetime.utcnow() - datetime.timedelta(hours=3)
    quedan = calendar.monthrange(hoy.year, hoy.month)[1] - hoy.day + 1
    return quedan * EL.get("shorts_por_dia", 2) * EL.get("creditos_por_short", 950)


def elevenlabs_tts(p, texto, destino, formato="16:9"):
    """Genera la frase en ElevenLabs (mp3) si hay clave y cupo. Devuelve True si lo hizo.
    Los largos (16:9) solo usan ElevenLabs si después queda la reserva para los Shorts del resto del mes."""
    import os, urllib.request
    key = os.environ.get("ELEVENLABS_API_KEY")
    vid = (p.get("elevenlabs") or {}).get("voice_id")
    if not key or not vid:
        return False
    u, mes = uso_mes()
    tope = EL.get("tope_uso", 112000) - (reserva_shorts() if formato != "9:16" else 0)
    if u.get(mes, 0) + len(texto) > tope:
        print(f"[tts] cupo de ElevenLabs para {'Shorts' if formato == '9:16' else 'largos (reserva de Shorts)'} agotado "
              f"({u.get(mes, 0)} caracteres usados en el mes): sigue con Chatterbox", flush=True)
        return False
    body = json.dumps({"text": texto, "model_id": EL.get("modelo", "eleven_multilingual_v2"),
                       # 16/12 (Felipe: voz natural, con énfasis y variación de energía, ritmo dinámico sin acelerar todo)
                       "voice_settings": EL.get("voice_settings", {"stability": 0.4, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True, "speed": 1.04})}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128", data=body,
                                 headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            mp3 = r.read()
    except Exception as e:
        print(f"[tts] ElevenLabs falló ({str(e)[:120]}): sigue con Chatterbox", flush=True)
        return False
    u[mes] = u.get(mes, 0) + len(texto)
    USO_P.parent.mkdir(parents=True, exist_ok=True)
    USO_P.write_text(json.dumps(u, indent=1))
    tmp = destino.with_suffix(".mp3")
    tmp.write_bytes(mp3)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(tmp), "-ar", "48000", "-ac", "1", str(destino)], check=True)
    tmp.unlink()
    return True


def post_chain(v, tempo):
    """Procesado opcional por perfil: tono (rubberband), EQ de radio y compresión suave."""
    post = v.get("post") or {}
    f = []
    st = post.get("semitonos", 0)
    if st:
        f.append(f"rubberband=pitch={2 ** (st / 12):.4f}:formant={post.get('formantes', 'preserved')}")
    t = tempo * post.get("tempo_extra", 1.0)
    if abs(t - 1) > 0.005:
        f.append(f"atempo={t:.3f}")
    if post.get("limpieza"):
        # Orden de Felipe 05/12: "que sea la voz, nada de ruiditos tras de la voz como zumbidos".
        # Quita graves (zumbido/hum), siseo de fondo y ruido entre frases sin tocar el timbre.
        # 05/12 (2.º correo): Felipe oyó un ZUMBIDO fuerte. Causa: "lowpass=f=12000" sobre audio de
        # Chatterbox a 24 kHz cae justo en la frecuencia de Nyquist; con afftdn delante el filtro se
        # vuelve inestable y genera un pitido de 12 kHz que crece hasta tapar la voz.
        # Regla: nunca un lowpass >= 0,45 * frecuencia de muestreo. Dos lowpass a 10,5 kHz son seguros.
        f += ["highpass=f=70", "afftdn=nr=12:nf=-40:tn=1", "lowpass=f=10500", "lowpass=f=10500",
              "agate=threshold=0.008:ratio=3:attack=3:release=180:range=0.12"]
    if post.get("suave"):
        # Limpieza mínima sin reducción espectral ni compuerta (afftdn/agate pueden sonar metálicos
        # o "robóticos"): solo graves bajo 60 Hz y agudos sobre 10,5 kHz. Seguro a 24 y 48 kHz.
        f += ["highpass=f=60", "lowpass=f=10500"]
    if post.get("eq") == "radio":
        f += ["highpass=f=70", "equalizer=f=120:t=q:w=1:g=3.5", "equalizer=f=350:t=q:w=1.2:g=-2",
              "equalizer=f=3200:t=q:w=1:g=2", "lowpass=f=13000",
              "acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"]
    return "".join(x + "," for x in f), t


def norm_tokens(s):
    """Minúsculas, sin acentos ni signos, números a palabras ("3,7" -> "tres coma siete")."""
    try:
        from num2words import num2words
    except Exception:
        num2words = None
    s = s.lower().replace("%", " por ciento ")

    def num(m):
        txt = m.group(0)
        if not num2words:
            return txt
        try:
            if "," in txt:
                a, b = txt.split(",", 1)
                return f"{num2words(int(a.replace('.', '') or 0), lang='es')} coma {' '.join(num2words(int(d), lang='es') for d in b if d.isdigit())}"
            return num2words(int(txt.replace(".", "")), lang="es")
        except Exception:
            return txt
    s = re.sub(r"\d[\d.]*(,\d+)?", num, s)
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-zñ]+", s)


def evaluar(asr, wav_path, texto):
    segs, _ = asr.transcribe(str(wav_path), language="es", word_timestamps=True, beam_size=1, vad_filter=False,
                             condition_on_previous_text=False)
    words = [w for s in segs for w in (s.words or [])]
    hyp = norm_tokens(" ".join(w.word for w in words))
    ref = norm_tokens(texto)
    score = difflib.SequenceMatcher(None, ref, hyp).ratio() if ref else 0
    fillers = [t for t in hyp if t in FILLERS and t not in ref]
    # Repetición: un trigrama dicho más veces que en el guion (frase repetida o cortada y vuelta a empezar).
    tri = lambda xs: [tuple(xs[i:i + 3]) for i in range(len(xs) - 2)]
    th, tr = tri(hyp), tri(ref)
    rep = [g for g in set(th) if th.count(g) >= 2 and th.count(g) > tr.count(g)]
    extra = max(0, len(hyp) - len(ref))
    # Pausas: silencio largo entre dos palabras dentro de la frase (orden de Felipe 03/12: voz fluida, sin pausas).
    pausas = [round(b.start - a.end, 2) for a, b in zip(words, words[1:]) if b.start - a.end > PAUSA_MAX]
    ok = score >= UMBRAL and not fillers and not rep and not pausas and extra <= max(1, len(ref) // 10)
    return {"ok": ok, "score": round(score, 3), "fillers": fillers, "repeticiones": [" ".join(g) for g in rep],
            "extra": extra, "pausas": pausas, "hyp": " ".join(hyp), "words": [(w.word.strip(), float(w.start), float(w.end)) for w in words]}


def alinear(texto, words, corte, tempo):
    """Tiempos para cada palabra del GUION (no de la transcripción), relativos al audio final."""
    script = texto.replace("*", "").split()
    if not script or not words:
        return []
    # Cada palabra puede expandirse a varios tokens ("3,7" -> tres coma siete): se reparte su tiempo entre ellos.
    def expand(items):
        toks = []
        for i, (w, a, b) in enumerate(items):
            parts = norm_tokens(w) or [""]
            step = (b - a) / len(parts)
            toks += [(t, a + step * k, a + step * (k + 1), i) for k, t in enumerate(parts)]
        return toks
    st = expand([(w, 0, 0) for w in script])
    ht = expand(words)
    times = [None] * len(script)
    for a, b, n in difflib.SequenceMatcher(None, [t[0] for t in st], [t[0] for t in ht], autojunk=False).get_matching_blocks():
        for k in range(n):
            si = st[a + k][3]
            t0, t1 = ht[b + k][1], ht[b + k][2]
            times[si] = (min(t0, times[si][0]), max(t1, times[si][1])) if times[si] else (t0, t1)
    known = [i for i, t in enumerate(times) if t]
    if not known:
        t0, t1 = words[0][1], words[-1][2]
        step = (t1 - t0) / len(script)
        times = [(t0 + step * i, t0 + step * (i + 1)) for i in range(len(script))]
    else:
        for i in range(len(times)):
            if times[i] is None:
                prev = max([k for k in known if k < i], default=None)
                nxt = min([k for k in known if k > i], default=None)
                a = times[prev][1] if prev is not None else words[0][1]
                b = times[nxt][0] if nxt is not None else words[-1][2]
                gap = list(range(prev + 1 if prev is not None else 0, nxt if nxt is not None else len(times)))
                step = (b - a) / max(1, len(gap))
                j = gap.index(i)
                times[i] = (a + step * j, a + step * (j + 1))
    return [{"w": w, "t0": round(max(0, (t[0] - corte) / tempo), 3), "t1": round(max(0, (t[1] - corte) / tempo), 3)}
            for w, t in zip(script, times)]


def limites_sonido(wav, umbral_db=-46):
    """Primer y último instante con sonido real (energía por tramos de 10 ms, respecto del pico). 25/12: Whisper marca
    el fin de la última palabra antes de que termine; con la energía la toma nunca se corta a mitad de palabra."""
    import array, math
    pcm = array.array("h", subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(wav), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                                          check=True, capture_output=True).stdout)
    n = 160
    rms = [math.sqrt(sum(x * x for x in pcm[i:i + n]) / n) for i in range(0, len(pcm) - n + 1, n)]
    if not rms or max(rms) <= 0:
        return None
    piso = max(rms) * 10 ** (umbral_db / 20)
    con = [i for i, r in enumerate(rms) if r > piso]
    return con[0] * 0.01, (con[-1] + 1) * 0.01, len(pcm) / 16000


def conector_toma(job, it, destino):
    """Frase ya generada con el conector de ElevenLabs (orden de Felipe 14/12: "utilizá el CONECTOR DE ELEVENLABS").
    Está en media/<ID>/voz_el/<frase>.mp3 (la baja voz_conector.yml) y solo se usa si el texto coincide con _manifest.json.
    No gasta créditos acá: ya se gastaron en el conector (se anotan en data/elevenlabs_uso.json)."""
    if not hay_conector(job, it):
        return False
    mp3 = (ROOT / job["out_dir"]).parent / "voz_el" / f"{it['name']}.mp3"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(mp3), "-ar", "48000", "-ac", "1", str(destino)], check=True)
    return True


def hay_conector(job, it):
    d = (ROOT / job["out_dir"]).parent / "voz_el"
    try:
        man = json.loads((d / "_manifest.json").read_text())
    except Exception:
        return False
    return (d / f"{it['name']}.mp3").exists() and (man.get("frases", {}).get(it["name"]) or {}).get("text") == it["text"]


def main(job_path):
    job_file = ROOT / job_path
    job = json.loads(job_file.read_text())
    if job.get("done"):
        print("ya hecho"); return
    # 09/12 (P020/L007 superó las 5 h de Actions y se perdió la voz): reanudación por frase y tope de tiempo.
    # Cada frase terminada queda en <out_dir>/_parcial.json (con su texto, voz y emoción); si se repite el pedido,
    # las frases idénticas con su .wav presente no se vuelven a generar. Si se pasa TTS_DEADLINE (epoch, lo fija
    # produce.py), se guarda lo hecho y sale con código 3 (pausa: la producción sigue en otra ejecución).
    import os
    out = ROOT / job["out_dir"]; out.mkdir(parents=True, exist_ok=True)
    parcial_p = out / "_parcial.json"
    try:
        parcial = json.loads(parcial_p.read_text()) if parcial_p.exists() else {}
    except Exception:
        parcial = {}
    deadline = float(os.environ.get("TTS_DEADLINE") or 0)
    firma = lambda it: {"text": it["text"], "voz": it.get("voz", "narrador"), "exaggeration": it.get("exaggeration"),
                        "corte": f"v3-cola-energia-tempo{VOICE.get('tempo', {}).get(job.get('formato', '16:9'), 1.0)}"}   # 25/12: invalida las frases viejas (cola corta y audio acelerado)
    res_by_idx = {}
    for idx, it in enumerate(job["items"]):
        c = parcial.get(it["name"])
        if c and c.get("firma") == firma(it) and (out / f"{it['name']}.wav").exists():
            if hay_conector(job, it) and c["res"].get("motor") != "elevenlabs-conector":
                continue   # hay toma del conector de ElevenLabs: reemplaza a la frase vieja (Chatterbox) del caché
            res_by_idx[idx] = c["res"]
    if res_by_idx:
        print(f"[tts] reanudación: {len(res_by_idx)}/{len(job['items'])} frases ya hechas en una ejecución anterior", flush=True)
    # 25/12: si el manifiesto del conector promete una toma y el mp3 no llegó, se frena (antes seguía con Chatterbox en silencio).
    try:
        man = json.loads((out.parent / "voz_el" / "_manifest.json").read_text()).get("frases", {})
    except Exception:
        man = {}
    faltan = [it["name"] for it in job["items"] if (man.get(it["name"]) or {}).get("text") == it["text"] and not (out.parent / "voz_el" / f"{it['name']}.mp3").exists()]
    if faltan:
        sys.exit(f"faltan mp3 del conector de ElevenLabs: {faltan}. Volver a correr voz_conector.yml y repetir el pedido.")
    lang = VOICE.get("idioma", "es")
    model = None
    if len(res_by_idx) < len(job["items"]):   # solo se carga el verificador si queda algo por generar
        from faster_whisper import WhisperModel
        asr = WhisperModel(VOICE.get("verificador", "small"), device="cpu", compute_type="int8")

    def chatterbox():
        """Chatterbox se carga solo si alguna frase no sale por ElevenLabs."""
        nonlocal model, conds_base
        if model is None:
            import torch, torchaudio
            from chatterbox.mtl_tts import ChatterboxMultilingualTTS
            model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
            model.generate("Hola, esto es una prueba de voz.", language_id=lang)   # calentamiento (la 1.ª sale lenta)
            conds_base = copy.deepcopy(model.conds)
        return model
    conds_base = None
    motores = set()
    perfiles = VOICE.get("perfiles", {})
    tempo_fmt = VOICE.get("tempo", {}).get(job.get("formato", "16:9"), 1.0)
    t0, perfil_actual = time.time(), None
    # Se agrupan por perfil para no cambiar de voz de referencia a cada frase.
    orden = sorted(range(len(job["items"])), key=lambda i: job["items"][i].get("voz", "narrador"))
    for idx in orden:
        it = job["items"][idx]
        if idx in res_by_idx:
            continue
        if deadline and time.time() > deadline:
            print(f"[tts] PAUSA por tiempo: {len(res_by_idx)}/{len(job['items'])} frases hechas; sigue en la próxima ejecución", flush=True)
            sys.exit(3)
        pname = it.get("voz", "narrador") if it.get("voz", "narrador") in perfiles or it.get("voz") is None else "narrador"
        if perfiles.get(pname, {}).get("estado") in ("prohibida", "en_prueba", "sin_uso"):   # 03/12 grave/aguda/mujer prohibidas; voces sin aprobar de Felipe tampoco se usan (05/12)
            print(f"[tts] voz '{pname}' no aprobada -> narrador ({it['name']})"); pname = "narrador"
        p = perfil(perfiles, pname)
        asegurar_referencia(p)
        wav_path = out / f"{it['name']}.wav"
        raw = out / f"{it['name']}.raw.wav"
        tomas = []
        motor_frase = None
        # 14/12: primero la toma hecha con el conector de ElevenLabs (si existe y el texto coincide).
        cand = out / f"{it['name']}.c0.wav"
        if conector_toma(job, it, cand):
            ev = evaluar(asr, cand, it["text"]); ev["archivo"] = cand; tomas.append(ev)
            motor_frase = "elevenlabs-conector"; motores.add("elevenlabs-conector")
            print(f"{it['name']} toma conector ElevenLabs: score {ev['score']} muletillas {ev['fillers']} repet. {ev['repeticiones']} extra {ev['extra']} pausas {ev['pausas']}", flush=True)
        # ElevenLabs (si hay clave y cupo): hasta 2 tomas, porque cada una gasta créditos.
        for intento in (range(2) if not tomas else []):
            cand = out / f"{it['name']}.e{intento}.wav"
            if not elevenlabs_tts(p, it["text"], cand, job.get("formato", "16:9")):
                break
            ev = evaluar(asr, cand, it["text"]); ev["archivo"] = cand; tomas.append(ev)
            if ev["pausas"] and ev["score"] >= UMBRAL and not ev["fillers"] and not ev["repeticiones"]:
                ev["ok"] = True   # 25/12 (Felipe): las pausas propias de la voz se respetan, no se regeneran
            print(f"{it['name']} toma ElevenLabs {intento + 1}: score {ev['score']} muletillas {ev['fillers']} repet. {ev['repeticiones']} extra {ev['extra']} pausas {ev['pausas']}", flush=True)
            if ev["ok"]:
                break
        if tomas and not motor_frase:
            motores.add("elevenlabs"); motor_frase = "elevenlabs"
        if not tomas:
            motor_frase = "chatterbox-multilingual"
            chatterbox()
            import torch, torchaudio
            motores.add("chatterbox-multilingual")
            if pname != perfil_actual:
                ref = p.get("referencia")
                if ref and (ROOT / ref).exists():
                    model.prepare_conditionals(str(ROOT / ref), exaggeration=p["exaggeration"])
                else:
                    model.conds = copy.deepcopy(conds_base)
                perfil_actual = pname
        for intento in (range(4) if not tomas else []):
            kw = dict(language_id=lang, exaggeration=it.get("exaggeration", p["exaggeration"]),
                      cfg_weight=p["cfg_weight"], temperature=p.get("temperature", 0.8))
            if intento:
                kw.update(temperature=max(0.45, 0.8 - 0.12 * intento), cfg_weight=min(0.7, p["cfg_weight"] + 0.07 * intento))
            torch.manual_seed(1000 * intento + idx)
            wav = model.generate(it["text"], **kw)
            cand = out / f"{it['name']}.t{intento}.wav"
            torchaudio.save(str(cand), wav, model.sr)
            ev = evaluar(asr, cand, it["text"])
            ev["archivo"] = cand
            tomas.append(ev)
            print(f"{it['name']} toma {intento + 1}: score {ev['score']} muletillas {ev['fillers']} repet. {ev['repeticiones']} extra {ev['extra']} pausas {ev['pausas']}", flush=True)
            if ev["ok"]:
                break
        best = max(tomas, key=lambda e: (e["ok"], e["score"] - 0.05 * len(e["fillers"]) - 0.05 * len(e["repeticiones"]) - 0.03 * len(e["pausas"])))
        best["archivo"].replace(raw)
        for e in tomas:
            if e["archivo"].exists():
                e["archivo"].unlink()
        ws = best["words"]
        ini = max(0.0, ws[0][1] - 0.12) if ws else 0.0
        fin = (ws[-1][2] + 0.24) if ws else None   # 25/12 (Felipe: palabras que se cortan): Whisper marca el fin de la última palabra antes de que termine; cola 0,24 s (antes 0,09)
        fade_d = 0.12
        lim = limites_sonido(raw) if motor_frase.startswith("elevenlabs") else None
        if lim and ws:   # tomas de ElevenLabs (limpias): la toma entera, del primer al último sonido real
            ini = max(0.0, min(ini, lim[0] - 0.05))
            fin = min(lim[2], max(fin, lim[1] + 0.10))
            fade_d = 0.06
        chain, tempo = post_chain(p, tempo_fmt)
        trim = f"atrim=start={ini:.3f}" + (f":end={fin:.3f}" if fin else "") + ",asetpts=PTS-STARTPTS,"
        fade = f"afade=t=out:st={max(0, (fin - ini) - fade_d):.3f}:d={fade_d}," if fin else ""
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af",
                        f"{trim}{fade}{chain}loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", str(wav_path)], check=True)
        raw.unlink()
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav_path)]).decode().strip())
        res_by_idx[idx] = {"name": it["name"], "file": str(wav_path.relative_to(ROOT)), "dur": round(dur, 2), "voz": pname, "motor": motor_frase,
                           "verificacion": {"ok": best["ok"], "score": best["score"], "tomas": len(tomas), "oido": best["hyp"]},
                           "palabras": alinear(it["text"], ws, ini, tempo)}
        parcial[it["name"]] = {"firma": firma(it), "res": res_by_idx[idx]}
        parcial_p.write_text(json.dumps(parcial, ensure_ascii=False))
        print(f"{it['name']}: {dur:.1f}s, {'OK' if best['ok'] else 'MEJOR TOMA (no perfecta)'} ({time.time() - t0:.0f}s)", flush=True)
    results = [res_by_idx[i] for i in range(len(job["items"]))]
    malas = [r["name"] for r in results if not r["verificacion"]["ok"]]
    job.update(done=True, motor="chatterbox-multilingual", motores=sorted(motores), voz=VOICE["nombre"], results=results, frases_dudosas=malas,
               finished=time.strftime("%Y-%m-%dT%H:%M:%S%z"), seconds=round(time.time() - t0))
    job_file.write_text(json.dumps(job, ensure_ascii=False, indent=1))
    (out / "_motor.json").write_text(json.dumps({"motor": "chatterbox-multilingual", "voz": VOICE["nombre"], "verificado_con": "faster-whisper",
                                                 "motores": sorted(motores), "frases_dudosas": malas}))


if __name__ == "__main__":
    main(sys.argv[1])
