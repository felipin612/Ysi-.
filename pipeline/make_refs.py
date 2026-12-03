#!/usr/bin/env python3
"""Crea las voces de referencia (mujer, hombre) con Piper 'sharvard' (dataset CC BY 3.0, 2 hablantes).
Corre en Actions (workflow voces.yml). El hablante femenino se detecta midiendo el tono (F0)."""
import pathlib, subprocess, sys, urllib.request, wave, json
import numpy as np
ROOT = pathlib.Path(__file__).resolve().parents[1]
base = "https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_ES/sharvard/medium/"
d = pathlib.Path("/tmp/piper"); d.mkdir(exist_ok=True)
for f in ("es_ES-sharvard-medium.onnx", "es_ES-sharvard-medium.onnx.json"):
    if not (d / f).exists():
        urllib.request.urlretrieve(base + f, d / f)
texto = ("Bienvenidos a una nueva pregunta. Hoy vamos a descubrir algo que parece imposible, "
         "pero que la ciencia ya explicó. Quedate hasta el final, porque la respuesta te va a sorprender.")
out = ROOT / "brand/voces"; out.mkdir(parents=True, exist_ok=True)
f0s = {}
for spk in (0, 1):
    wav = d / f"spk{spk}.wav"
    subprocess.run([sys.executable, "-m", "piper", "-m", str(d / "es_ES-sharvard-medium.onnx"), "-s", str(spk), "-f", str(wav), "--", texto], check=True)
    import librosa
    y, sr = librosa.load(str(wav), sr=16000)
    f0, v, _ = librosa.pyin(y, fmin=60, fmax=400, sr=sr)
    f0s[spk] = float(np.nanmedian(f0[v]))
mujer = max(f0s, key=f0s.get); hombre = min(f0s, key=f0s.get)
for name, spk in (("mujer", mujer), ("hombre", hombre)):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(d / f"spk{spk}.wav"), "-ar", "24000", "-ac", "1",
                    "-af", "loudnorm=I=-18", str(out / f"{name}.wav")], check=True)
(out / "LEEME.json").write_text(json.dumps({"origen": "Piper es_ES-sharvard-medium (rhasspy/piper-voices)", "licencia_dataset": "CC BY 3.0 (Sharvard corpus, University of Edinburgh DataShare)",
    "f0_mediana_hz": f0s, "mujer": f"hablante {mujer}", "hombre": f"hablante {hombre}", "texto": texto}, ensure_ascii=False, indent=1))
print(f0s, "mujer=", mujer)
