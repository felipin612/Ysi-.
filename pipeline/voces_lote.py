#!/usr/bin/env python3
"""Clona por lotes voces de la biblioteca de ElevenLabs a partir de su muestra pública (preview, 0 créditos).
Uso: python pipeline/voces_lote.py jobs/voz_elevenlabs/V008.json <fragmento> <total>
- Descarga la preview de cada voz del fragmento -> out/ref/<nombre>.wav (referencia de clonado, no se versiona)
  y brand/voces/muestras_<ID>/<nombre>_original.mp3 (para escuchar la voz real).
- Arma un pedido temporal y llama a pipeline/voice_test.py (Chatterbox + Whisper + control de ruido).
- Deja <nombre>_clon.mp3 y resumen_<fragmento>.json en brand/voces/muestras_<ID>/."""
import json, pathlib, shutil, subprocess, sys, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
job_path, k, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
job = json.loads((ROOT / job_path).read_text())
voces = job["voces"][k::n]
dest = ROOT / f"brand/voces/muestras_{job['id']}"; dest.mkdir(parents=True, exist_ok=True)
ref_dir = ROOT / "out/ref"; ref_dir.mkdir(parents=True, exist_ok=True)
presets, fallidas = [], []
for v in voces:
    nom = v["nombre"]; tmp = ref_dir / f"{nom}_dl.mp3"
    try:
        req = urllib.request.Request(v["preview_url"], headers={"User-Agent": "Mozilla/5.0"})
        tmp.write_bytes(urllib.request.urlopen(req, timeout=60).read())
        # Referencia: mono 24 kHz, sin silencio inicial, máximo 20 s.
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(tmp), "-af",
                        "silenceremove=start_periods=1:start_threshold=-45dB", "-t", "20", "-ac", "1", "-ar", "24000",
                        str(ref_dir / f"{nom}.wav")], check=True)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(tmp), "-t", "25", "-ac", "1", "-af",
                        "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-b:a", "64k",
                        str(dest / f"{nom}_original.mp3")], check=True)
    except Exception as e:
        print("no se pudo descargar", nom, e, flush=True)
        fallidas.append({"nombre": nom, "error": str(e)[:200]})
        continue
    voz = dict(job["voz_base"]); voz["referencia"] = f"out/ref/{nom}.wav"
    presets.append({"nombre": f"{nom}_clon", "descripcion": f"{v['voz']} ({v['voice_id']})", "voz": voz})

sub = ROOT / f"out/sub_{k}.json"
sub.write_text(json.dumps({"id": job["id"], "texto": job["texto"], "presets": presets}, ensure_ascii=False))
if presets:
    subprocess.run([sys.executable, str(ROOT / "pipeline/voice_test.py"), str(sub.relative_to(ROOT))], check=True)
res = json.loads((ROOT / "out/voz/resumen.json").read_text()) if presets else []
for p in presets:
    mp3 = ROOT / f"out/voz/{p['nombre']}.mp3"
    if mp3.exists():
        shutil.copy(mp3, dest / mp3.name)
res.append({"no_descargadas": fallidas})
(dest / f"resumen_{k}.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
print("fragmento", k, "listo:", len(presets), "voces,", len(fallidas), "fallidas")
