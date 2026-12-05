#!/usr/bin/env python3
"""Genera la misma frase con varias configuraciones de voz para comparar de oído.
Uso: python pipeline/voice_test.py jobs/voz_prueba/<archivo>.json  -> out/voz/<preset>.mp3 + resumen.json"""
import json, pathlib, subprocess, sys, copy
ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "pipeline"))
import tts

job = json.loads((ROOT / sys.argv[1]).read_text())
import torch, torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
model.generate("Hola, esto es una prueba de voz.", language_id="es")
conds_base = copy.deepcopy(model.conds)
asr = None
try:
    from faster_whisper import WhisperModel
    asr = WhisperModel(tts.VOICE.get("verificador", "small"), device="cpu", compute_type="int8")
except Exception as e:
    print("sin Whisper:", e)
def oir(f):
    if not asr:
        return None
    segs, _ = asr.transcribe(str(f), language="es")
    return " ".join(x.text.strip() for x in segs)
out = ROOT / "out/voz"; out.mkdir(parents=True, exist_ok=True)
res = []
for pr in job["presets"]:
    v = copy.deepcopy(tts.VOICE); v.update(pr.get("voz", {}))
    # Voz clonada: se toma el timbre y la entonación de un audio de referencia (brand/voces/*.wav).
    ref = v.get("referencia")
    if ref and (ROOT / ref).exists():
        model.prepare_conditionals(str(ROOT / ref), exaggeration=v["exaggeration"])
    else:
        model.conds = copy.deepcopy(conds_base)
    torch.manual_seed(int(v.get("semilla", 7)))
    # Igual que en producción: una frase por generación, unidas con una pausa breve.
    import re
    # "por_frase": false genera el texto entero de una vez: la entonación fluye entre frases
    # (más natural; pedido de Felipe 05/12 15:19 "suena robótica"). "pausa": silencio entre frases.
    texto = job.get("texto_preset", {}).get(pr["nombre"], job["texto"])
    frases = [f for f in re.split(r"(?<=[.?!])\s+", texto) if f.strip()] if v.get("por_frase", True) else [texto]
    kw = dict(exaggeration=v["exaggeration"], cfg_weight=v["cfg_weight"], temperature=v.get("temperature", 0.8))
    for k in ("repetition_penalty", "min_p", "top_p"):
        if k in v:
            kw[k] = v[k]
    partes = []
    for fr in frases:
        w = model.generate(fr, language_id="es", **kw)
        partes += [w, torch.zeros(1, int(model.sr * v.get("pausa", 0.35)))]
    wav = torch.cat(partes, dim=-1)
    raw = out / f"{pr['nombre']}_raw.wav"; torchaudio.save(str(raw), wav, model.sr)
    mp3 = out / f"{pr['nombre']}.mp3"
    chain = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1,silenceremove=stop_periods=-1:stop_duration=0.45:stop_threshold=-40dB," + tts.post_chain(v, v.get("tempo", {}).get("16:9", 1.0))[0] + "loudnorm=I=-16:TP=-1.5:LRA=11"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af", chain, "-ar", "48000", "-b:a", "160k", str(mp3)], check=True)
    import librosa, numpy as np
    y, sr = librosa.load(str(mp3), sr=16000)
    f0, vf, _ = librosa.pyin(y, fmin=60, fmax=400, sr=sr)
    f = f0[vf]
    # Variación de entonación en semitonos (desvío): una voz plana/robótica da valores bajos.
    f0_var = round(float(np.std(12 * np.log2(f / np.median(f)))), 2) if len(f) else None
    # Control de ruido a banda completa (48 kHz). Antes se medía a 16 kHz y no se veía el pitido de
    # 12 kHz que Felipe escuchó el 05/12. tono_agudo_db: energía > 10,5 kHz; fondo_db: 10 % más silencioso.
    y48, _ = librosa.load(str(mp3), sr=48000)
    S = np.abs(np.fft.rfft(y48)) ** 2; fr = np.fft.rfftfreq(len(y48), 1 / 48000)
    agudo = 10 * np.log10(S[fr > 10500].sum() / (S.sum() + 1e-20) + 1e-20)
    tr = y48[: len(y48) // 960 * 960].reshape(-1, 960); rms = 20 * np.log10(np.sqrt((tr ** 2).mean(1)) + 1e-9)
    fondo = float(np.percentile(rms, 10))
    res.append({"preset": pr["nombre"], "descripcion": pr.get("descripcion", ""), "voz": pr.get("voz", {}),
                "f0_mediana_hz": round(float(np.median(f)), 1) if len(f) else None, "duracion_s": round(len(y) / sr, 2), "referencia": ref, "oido": oir(mp3),
                "f0_variacion_st": f0_var, "tono_agudo_db": round(float(agudo), 1), "fondo_db": round(fondo, 1),
                "ruido_ok": bool(agudo < -30 and fondo < -50)})
    print(res[-1], flush=True)
refs = sorted({pr.get("voz", {}).get("referencia") for pr in job["presets"]} - {None})
res.append({"referencias_transcritas": {r: oir(ROOT / r) for r in refs}})
(out / "resumen.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
