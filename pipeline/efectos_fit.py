#!/usr/bin/env python3
"""Ubica y estima los efectos de sonido (whoosh, pop) dentro de la mezcla final de un video.
Usa las posiciones teóricas del render (Video.jsx: whoosh 7 cuadros antes de cada escena salvo la primera,
pop 6 cuadros después de cada escena; +2 cuadros de portada al inicio) y ajusta tiempo (±60 ms) y ganancia
por mínimos cuadrados. Devuelve la pista de efectos estimada (misma longitud y canales que la mezcla).
"""
import json, subprocess, numpy as np
SR = 48000; FPS = 30; PORTADA = 2

def cargar(f, ch=2):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).astype(np.float64).reshape(-1, ch)

def frames_escena(e):
    return max(15, round((e.get("dur") or 4) * FPS))

def eventos(sb):
    starts, s = [], 0
    for e in sb["escenas"]:
        starts.append(s); s += frames_escena(e)
    ev = []
    if sb.get("sfx") is False:
        return ev
    for i, fr in enumerate(starts):
        if i > 0:
            ev.append(("whoosh", (fr - 7 + PORTADA) / FPS, 14 / FPS))
        ev.append(("pop", (fr + 6 + PORTADA) / FPS, 10 / FPS))
    return ev

def estimar(mezcla, sb, sfx_dir):
    """mezcla: array (N, ch). Devuelve (pista_efectos, informe)."""
    N, ch = mezcla.shape
    src = {k: cargar(f"{sfx_dir}/{k}.wav", ch) for k in ("whoosh", "pop")}
    pista = np.zeros_like(mezcla); inf = []
    for nombre, t0, dur in eventos(sb):
        s = src[nombre][: int(round(dur * SR))]          # Remotion corta el efecto al largo de la Sequence
        n0 = int(round(t0 * SR)); L = len(s)
        mejor = None
        for d in range(-int(0.06 * SR), int(0.06 * SR) + 1, 8):
            a = n0 + d
            if a < 0 or a + L > N: continue
            seg = mezcla[a:a + L]
            g = float((seg * s).sum() / ((s * s).sum() + 1e-20))
            if mejor is None or abs(g) > abs(mejor[1]): mejor = (a, g)
        if mejor is None: continue
        # refinamiento a 1 muestra
        a0 = mejor[0]; best = mejor
        for a in range(a0 - 8, a0 + 9):
            if a < 0 or a + L > N: continue
            seg = mezcla[a:a + L]; g = float((seg * s).sum() / ((s * s).sum() + 1e-20))
            if abs(g) > abs(best[1]): best = (a, g)
        a, g = best
        seg = mezcla[a:a + L]; res = seg - g * s
        expl = 1 - (res ** 2).sum() / ((seg ** 2).sum() + 1e-20)
        pista[a:a + L] += g * s
        inf.append({"efecto": nombre, "t": round(a / SR, 3), "desvio_ms": round((a - int(round(t0 * SR))) / SR * 1000, 1),
                    "ganancia": round(g, 4), "energia_explicada": round(float(expl), 3)})
    return pista, inf

if __name__ == "__main__":
    import sys
    x = cargar(sys.argv[1]); sb = json.load(open(sys.argv[2]))
    p, inf = estimar(x, sb, sys.argv[3])
    print(json.dumps(inf, ensure_ascii=False))
