#!/usr/bin/env python3
"""Capa de efectos de sonido sincronizados (orden de Felipe 12/12 20:56 ART: pops, dings y movimientos que acompañen
lo visual "sin saturar el video ni dificultar que se entienda la voz").

Se mezcla DESPUÉS de la limpieza de voz (limpiar_voz en produce.py) para no tocar esa cadena: la limpieza solo
conoce el pop de entrada de escena que pone Video.jsx; estos efectos nuevos no pasan por DeepFilterNet (que los
trataría como ruido) ni ensucian el control de soplido. La imagen no se toca (video copiado bit a bit).

Tiempos: los mismos que usa Video.jsx, leídos del storyboard (pipeline/ritmo.py los fija):
- acento "impacto" (gancho, cuadro 0)  -> impacto.wav   pico ≈ -15 dBFS
- acento "golpe" (palabra clave)        -> ding.wav      pico ≈ -21 dBFS
- sticker con "a" (aparece un dibujo)   -> pop.wav       pico ≈ -21 dBFS (se omite si cae a < 0,25 s de otro efecto)
- barrido de transición (cada 3 escenas, el mismo que dibuja Video.jsx) -> swish.wav pico ≈ -24 dBFS
  (swish corto y suave, distinto del whoosh retirado el 06/12; se apaga con "swish": false en el storyboard)
- "huss" de la escena (estilo pueblo de bloques) -> huss.wav pico ≈ -19 dBFS
Todo se apaga con "sfx": false o "ritmo": false. Después de sumar: limitador a -3 dBFS (R04 pide pico ≤ -1 dB; con -1,9 el AAC dejó S038 en -0,9 dBFS el 15/12).

Uso: python pipeline/capa_sfx.py out/<ID>.mp4 media/<ID>/storyboard.json [informe.json]
"""
import json, pathlib, subprocess, sys
import numpy as np

FPS = 30
PORTADA = 2          # cuadros de portada que produce.py antepone al video
SR = 48000
SFX = pathlib.Path(__file__).resolve().parents[1] / "render/public/sfx"
PICO_DB = {"impacto": -15.0, "ding": -21.0, "pop": -21.0, "swish": -24.0, "huss": -19.0}
SEPARACION_POP = 0.25
SEPARACION_DING = 6.0


def cargar(f, ch=2):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).astype(np.float64).reshape(-1, ch)


def frames(s):
    return max(15, round((s.get("dur") or 4) * FPS))


def eventos(sb):
    if sb.get("sfx") is False or sb.get("ritmo") is False:
        return []
    ev, start = [], 0
    for i, s in enumerate(sb["escenas"]):
        for a in s.get("acentos") or []:
            if a["tipo"] == "impacto":
                ev.append(("impacto", (PORTADA + start + a["f"]) / FPS))
            elif a["tipo"] == "golpe":
                ev.append(("ding", (PORTADA + start + a["f"]) / FPS))
        for q in s.get("huss") or []:   # 26/12: respiración del estilo pueblo de bloques, en el mismo instante que la nubecita
            ev.append(("huss", (PORTADA + start) / FPS + q))
        # 16/12 (Felipe: "no quiero que cada vez que aparezcan los recursos visuales haya un sonidito que aturda"):
        # los dibujos aparecen en silencio salvo con "sfx_stickers": true; el swish de barrido queda apagado salvo "swish": true.
        for st in (s.get("stickers") or []) if sb.get("sfx_stickers") is True else []:
            if isinstance(st, dict) and st.get("a") is not None:
                ev.append(("pop", (PORTADA + start + st["a"] + 2) / FPS))
        if i > 0 and i % 3 == 0 and sb.get("swish") is True and (sb.get("transiciones") or "barrido") == "barrido":
            ev.append(("swish", (PORTADA + start - 5) / FPS))
        start += frames(s)
    ev.sort(key=lambda e: e[1])
    # Sin amontonar: un pop que cae pegado a otro efecto se omite (el otro ya marca el momento).
    out = []
    for e in ev:
        if e[0] == "pop" and any(abs(e[1] - o[1]) < SEPARACION_POP for o in out):
            continue
        # 16/12: un "ding" de palabra clave como máximo cada SEPARACION_DING s (antes uno por palabra clave).
        if e[0] == "ding" and any(o[0] == "ding" and e[1] - o[1] < SEPARACION_DING for o in out):
            continue
        out.append(e)
    return out


def aplicar(mp4, sb, informe=None):
    mp4 = pathlib.Path(mp4)
    ev = eventos(sb)
    if not ev:
        print(f"[sfx] {mp4.name}: sin efectos (apagado)", flush=True)
        return {"efectos": 0}
    x = cargar(mp4)
    N = len(x)
    src = {}
    for k in PICO_DB:
        s = cargar(SFX / f"{k}.wav", 1)[:, 0]
        src[k] = s / (np.abs(s).max() + 1e-9) * 10 ** (PICO_DB[k] / 20)
    capa = np.zeros(N)
    cuenta = {}
    for k, t in ev:
        a = int(round(t * SR))
        if a < 0 or a >= N:
            continue
        s = src[k][: N - a]
        capa[a:a + len(s)] += s
        cuenta[k] = cuenta.get(k, 0) + 1
    y = x + capa[:, None]
    wav = mp4.with_name(mp4.stem + "_sfx.wav")
    (np.clip(y, -1, 1).astype(np.float32)).tofile(wav.with_suffix(".f32"))
    tmp = mp4.with_name(mp4.stem + "_sfx.mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(mp4), "-f", "f32le", "-ar", str(SR), "-ac", "2",
                    "-i", str(wav.with_suffix(".f32")), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
                    "-af", "alimiter=limit=0.71:attack=1:release=40:level=false", "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", str(tmp)], check=True)
    wav.with_suffix(".f32").unlink(missing_ok=True)
    tmp.replace(mp4)
    dur = N / SR
    rep = {"efectos": sum(cuenta.values()), "por_tipo": cuenta, "por_minuto": round(sum(cuenta.values()) / dur * 60, 1),
           "picos_dbfs": PICO_DB}
    print(f"[sfx] {mp4.name}: {json.dumps(rep, ensure_ascii=False)}", flush=True)
    if informe:
        pathlib.Path(informe).write_text(json.dumps(rep, ensure_ascii=False, indent=1))
    return rep


if __name__ == "__main__":
    aplicar(sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3] if len(sys.argv) > 3 else None)
