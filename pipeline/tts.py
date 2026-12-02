#!/usr/bin/env python3
"""Narración con Chatterbox Multilingual (gratis, CPU) para ¿Y SI...?.

Uso: python pipeline/tts.py jobs/tts/<archivo>.json
Formato del job:
{"out_dir": "media/<ID>/voz", "items": [{"name": "s01", "text": "...", "exaggeration": 0.5, "cfg_weight": 0.5}], "done": false}

Al terminar marca "done": true, escribe la duración de cada audio y deja la firma
"motor": "chatterbox-multilingual" que el control de calidad exige (regla R08).
"""
import json, sys, time, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parents[1]
VOICE = json.loads((ROOT / "pipeline/voice.json").read_text())


def post_chain(v, tempo):
    """Procesado de locutor: tono más grave (rubberband conserva los formantes), EQ cálida y compresión suave."""
    post = v.get("post") or {}
    f = []
    st = post.get("semitonos", 0)
    if st:
        f.append(f"rubberband=pitch={2 ** (st / 12):.4f}:formant=preserved")
    t = tempo * post.get("tempo_extra", 1.0)
    if abs(t - 1) > 0.005:
        f.append(f"atempo={t:.3f}")
    if post.get("eq") == "radio":
        f += ["highpass=f=70", "equalizer=f=120:t=q:w=1:g=3.5", "equalizer=f=350:t=q:w=1.2:g=-2",
              "equalizer=f=3200:t=q:w=1:g=2", "lowpass=f=13000",
              "acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2"]
    return "".join(x + "," for x in f)


def main(job_path):
    job_file = ROOT / job_path
    job = json.loads(job_file.read_text())
    if job.get("done"):
        print("ya hecho"); return
    import torch, torchaudio
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    torch.set_num_threads(max(1, torch.get_num_threads()))
    model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    ref = VOICE.get("referencia")
    ref = str(ROOT / ref) if ref and (ROOT / ref).exists() else None
    out = ROOT / job["out_dir"]; out.mkdir(parents=True, exist_ok=True)
    # Calentamiento: la primera generación del modelo sale lenta; se descarta.
    model.generate("Hola, esto es una prueba de voz.", language_id=VOICE.get("idioma", "es"))
    results = []
    tempo = VOICE.get("tempo", {}).get(job.get("formato", "16:9"), 1.0)
    t0 = time.time()
    for it in job["items"]:
        wav_path = out / f"{it['name']}.wav"
        kw = dict(language_id=VOICE.get("idioma", "es"),
                  exaggeration=it.get("exaggeration", VOICE["exaggeration"]),
                  cfg_weight=it.get("cfg_weight", VOICE["cfg_weight"]),
                  temperature=VOICE.get("temperature", 0.8))
        if ref:
            kw["audio_prompt_path"] = ref
        wav = model.generate(it["text"], **kw)
        # Si sale demasiado lenta (< 1,9 palabras/s, señal de relleno o balbuceo), se regenera hasta 2 veces y se queda la más corta.
        words = len(it["text"].split())
        for intento in range(2):
            if words < 4 or wav.shape[-1] / model.sr <= words / 1.9:
                break
            print(f"{it['name']}: lenta ({wav.shape[-1] / model.sr:.1f}s para {words} palabras), regenerando ({intento + 1}/2)", flush=True)
            kw2 = dict(kw, exaggeration=min(0.9, kw["exaggeration"] + 0.15 * (intento + 1)), cfg_weight=max(0.25, kw["cfg_weight"] - 0.1))
            wav2 = model.generate(it["text"], **kw2)
            if wav2.shape[-1] < wav.shape[-1]:
                wav = wav2
        torchaudio.save(str(wav_path), wav, model.sr)
        # Recorta silencio inicial y normaliza a -16 LUFS (voz de YouTube).
        tmp = wav_path.with_suffix(".tmp.wav")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav_path), "-af",
                        f"silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,{post_chain(VOICE, tempo)}loudnorm=I=-16:TP=-1.5:LRA=11",
                        "-ar", "48000", str(tmp)], check=True)
        tmp.replace(wav_path)
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav_path)]).decode().strip())
        results.append({"name": it["name"], "file": str(wav_path.relative_to(ROOT)), "dur": round(dur, 2)})
        print(f"{it['name']}: {dur:.1f}s ({time.time() - t0:.0f}s acumulado)", flush=True)
    job.update(done=True, motor="chatterbox-multilingual", voz=VOICE["nombre"], results=results,
               finished=time.strftime("%Y-%m-%dT%H:%M:%S%z"), seconds=round(time.time() - t0))
    job_file.write_text(json.dumps(job, ensure_ascii=False, indent=1))
    (out / "_motor.json").write_text(json.dumps({"motor": "chatterbox-multilingual", "voz": VOICE["nombre"]}))


if __name__ == "__main__":
    main(sys.argv[1])
