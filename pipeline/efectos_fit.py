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

def con_whoosh(sb):
    """¿El render lleva whoosh? Desde el 06/12 (correo de Felipe 13:36: "elimina los woosh") Video.jsx solo los pone
    si el storyboard dice "whoosh": true. Las piezas renderizadas antes (S001–S013, L001–L003) sí los tienen."""
    return sb.get("whoosh") is True


def eventos(sb, whoosh=None):
    whoosh = con_whoosh(sb) if whoosh is None else whoosh
    starts, s = [], 0
    for e in sb["escenas"]:
        starts.append(s); s += frames_escena(e)
    ev = []
    if sb.get("sfx") is False:
        return ev
    for i, fr in enumerate(starts):
        if i > 0 and whoosh:
            ev.append(("whoosh", (fr - 7 + PORTADA) / FPS, 14 / FPS))
        if sb.get("pop_escena") is True:   # 16/12: el render ya no pone el pop de escena salvo con "pop_escena": true
            ev.append(("pop", (fr + 6 + PORTADA) / FPS, 10 / FPS))
    return ev

def estimar(mezcla, sb, sfx_dir, whoosh=None, tolerante=False):
    """mezcla: array (N, ch). Devuelve (pista_efectos, informe, pista_solo_whoosh).
    whoosh: True/False fuerza si el original tiene whoosh (None = según el storyboard, ver con_whoosh).
    tolerante: un whoosh que no aparece (ni ampliando la búsqueda a ±0,5 s) no frena el proceso: no se resta nada
    en ese punto y queda en el informe como "no_encontrado" (se usa al QUITAR los whoosh: si no está, no hay qué quitar)."""
    N, ch = mezcla.shape
    src = {k: cargar(f"{sfx_dir}/{k}.wav", ch) for k in ("whoosh", "pop")}
    pista = np.zeros_like(mezcla); pista_w = np.zeros_like(mezcla); inf = []
    deriva = 0                      # corrimiento acumulado (muestras): los cortes reales se corren por redondeo
    evs = eventos(sb, whoosh)
    # 1) whoosh: ajuste de tiempo (±120 ms alrededor de la deriva acumulada) y ganancia por mínimos cuadrados
    w_ok = []
    for nombre, t0, dur in evs:
        if nombre != "whoosh":
            continue
        s = src["whoosh"][: int(round(dur * SR))]; L = len(s)
        n0 = int(round(t0 * SR)) + deriva
        def ajuste(a):
            seg = mezcla[a:a + L]; return float((seg * s).sum() / ((s * s).sum() + 1e-20))
        def buscar(rango):
            cand = [a for a in range(n0 - int(rango * SR), n0 + int(rango * SR) + 1, 8) if 0 <= a and a + L <= N]
            a = max(cand, key=lambda a: abs(ajuste(a)))
            a = max([b for b in range(a - 8, a + 9) if 0 <= b and b + L <= N], key=lambda b: abs(ajuste(b)))
            g = ajuste(a); seg = mezcla[a:a + L]; res = seg - g * s
            return a, g, 1 - (res ** 2).sum() / ((seg ** 2).sum() + 1e-20)
        a, g, expl = buscar(0.12)
        if expl < 0.3 and tolerante:
            a, g, expl = buscar(0.5)
        if expl < 0.3:
            if not tolerante:
                raise RuntimeError(f"whoosh no encontrado en {t0:.2f} s (explicada {expl:.3f}): no se procesa para no tocar los efectos")
            inf.append({"efecto": "whoosh", "t": round(t0, 3), "no_encontrado": True, "energia_explicada": round(float(expl), 3)})
            continue
        deriva = a - int(round(t0 * SR))
        pista[a:a + L] += g * s; pista_w[a:a + L] += g * s
        w_ok.append((t0, a, g))
        inf.append({"efecto": "whoosh", "t": round(a / SR, 3), "muestra": int(a), "desvio_ms": round(deriva / SR * 1000, 1),
                    "ganancia": round(g, 4), "energia_explicada": round(float(expl), 3)})
    # 2) pop: el render lo pone 13 cuadros después del whoosh de su escena, a volumen 0,22 (whoosh 0,30).
    #    Tiempo y ganancia se toman del whoosh más cercano (el pop cae sobre la voz y no se puede ajustar solo).
    if w_ok:
        for nombre, t0, dur in evs:
            if nombre != "pop":
                continue
            s = src["pop"][: int(round(dur * SR))]; L = len(s)
            tw, aw, gw = min(w_ok, key=lambda w: abs(w[0] - t0))
            a = int(round(t0 * SR)) + (aw - int(round(tw * SR)))
            g = gw * 0.22 / 0.30
            if a < 0 or a + L > N:
                continue
            seg = mezcla[a:a + L]; res = seg - g * s
            red = 10 * np.log10((seg ** 2).sum() / ((res ** 2).sum() + 1e-20))
            pista[a:a + L] += g * s
            inf.append({"efecto": "pop", "t": round(a / SR, 3), "desvio_ms": round((a - int(round(t0 * SR))) / SR * 1000, 1),
                        "ganancia": round(g, 4), "reduccion_db_al_restar": round(float(red), 2)})
    else:
        # Sin whoosh (piezas nuevas): cada pop se ajusta solo (tiempo ±120 ms sobre la deriva y ganancia por mínimos
        # cuadrados). Si no se distingue de la voz (baja < 0,5 dB al restarlo) no se resta: queda dentro de la voz.
        for nombre, t0, dur in evs:
            if nombre != "pop":
                continue
            s = src["pop"][: int(round(dur * SR))]; L = len(s)
            n0 = int(round(t0 * SR)) + deriva
            def ajuste(a):
                seg = mezcla[a:a + L]; return float((seg * s).sum() / ((s * s).sum() + 1e-20))
            cand = [a for a in range(n0 - int(0.12 * SR), n0 + int(0.12 * SR) + 1, 4) if 0 <= a and a + L <= N]
            if not cand:
                continue
            a = max(cand, key=lambda a: abs(ajuste(a)))
            g = ajuste(a); seg = mezcla[a:a + L]; res = seg - g * s
            red = 10 * np.log10((seg ** 2).sum() / ((res ** 2).sum() + 1e-20))
            if g <= 0 or red < 0.5:
                inf.append({"efecto": "pop", "t": round(t0, 3), "no_encontrado": True, "reduccion_db_al_restar": round(float(red), 2)})
                continue
            deriva = a - int(round(t0 * SR))
            pista[a:a + L] += g * s
            inf.append({"efecto": "pop", "t": round(a / SR, 3), "desvio_ms": round(deriva / SR * 1000, 1),
                        "ganancia": round(g, 4), "reduccion_db_al_restar": round(float(red), 2)})
    return pista, inf, pista_w

if __name__ == "__main__":
    import sys
    x = cargar(sys.argv[1]); sb = json.load(open(sys.argv[2]))
    p, inf, _ = estimar(x, sb, sys.argv[3])
    print(json.dumps(inf, ensure_ascii=False))
