#!/usr/bin/env python3
"""Limpieza de voz por video (¿Y SI...?, 05/12, pedido de Felipe "zumbido de fondo").

Reducción de ruido espectral (Wiener con decisión dirigida) con perfil de ruido medido EN CADA VIDEO
en sus propias pausas entre palabras. El perfil se suaviza en frecuencia (mediana) para que las líneas
tonales de la música de fondo (pad ámbar: 105-393 Hz) queden por encima del umbral y NO se toquen.
Ganancia común para L y R (calculada sobre el canal medio): conserva la imagen estéreo de la música.
Suavizado temporal y en frecuencia de la ganancia + piso mínimo para evitar "ruido musical"/voz metálica.

Uso: limpia.py entrada.wav salida.wav [--piso -26] [--sobre 1.6]
Imprime un JSON con las medidas antes/después.
"""
import json, sys, argparse
import numpy as np, scipy.io.wavfile as w, scipy.signal as sg
from scipy.ndimage import median_filter, uniform_filter1d

ap = argparse.ArgumentParser()
ap.add_argument("inp"); ap.add_argument("out")
ap.add_argument("--piso", type=float, default=-24.0, help="atenuación máxima en dB")
ap.add_argument("--sobre", type=float, default=1.6, help="factor de sobre-estimación del ruido")
ap.add_argument("--alfa", type=float, default=0.97, help="decisión dirigida")
ap.add_argument("--storyboard", default=None, help="storyboard.json: protege los whoosh de transición")
ap.add_argument("--offset", type=float, default=0.0, help="inicio del tramo dentro del video (s), para procesar largos por partes")
ap.add_argument("--inicio", type=float, default=0.10, help="segundos iniciales a no usar para el perfil (portada)")
a = ap.parse_args()

sr, x = w.read(a.inp)
x = x.astype(np.float64) / 32768.0
if x.ndim == 1:
    x = x[:, None]
N = len(x)
NFFT, HOP = 2048, 512
win = sg.windows.hann(NFFT, sym=False)

def stft(s):
    f, t, Z = sg.stft(s, sr, window=win, nperseg=NFFT, noverlap=NFFT - HOP, boundary="even", padded=True)
    return f, Z

def istft(Z):
    _, s = sg.istft(Z, sr, window=win, nperseg=NFFT, noverlap=NFFT - HOP, boundary=True)
    return s[:N]

mid = x.mean(1)
f, M = stft(mid)
Pm = np.abs(M) ** 2 + 1e-20
lvl = 10 * np.log10(Pm.sum(0))
t = np.arange(Pm.shape[1]) * HOP / sr
speech_med = np.median(lvl[lvl > -100])
# Pausas reales: muy por debajo de la voz pero no silencio digital, y fuera de la portada.
gap = (lvl < speech_med - 15) & (lvl > -110) & (t + a.offset > a.inicio)
if gap.sum() < 20:  # muy pocas pausas: usa el 10 % de cuadros más bajos que no sean silencio digital
    cand = np.where((lvl > -110) & (t > a.inicio))[0]
    gap = np.zeros_like(gap); gap[cand[np.argsort(lvl[cand])[:max(20, len(cand) // 10)]]] = True
# Perfil de ruido por mínimos estadísticos: percentil 20 de cada bin sobre los cuadros con señal (no silencio digital).
# El ruido estacionario es exponencial por bin: el percentil 20 equivale a 0,223 x la media -> se corrige x4,48.
act = (lvl > -100) & (t + a.offset > a.inicio)
noise = np.percentile(Pm[:, act], 20, axis=1) * 4.48
noise_s = median_filter(noise, size=11, mode="nearest")
noise_s = np.minimum(noise_s, uniform_filter1d(noise, 31))
noise_s = np.maximum(noise_s, 1e-20)

def wiener_gain(P):
    nz = noise_s[:, None] * a.sobre
    post = P / nz
    G = np.ones_like(P)
    prev = np.ones(P.shape[0])
    floor = 10 ** (a.piso / 20)
    for k in range(P.shape[1]):
        prio = a.alfa * (prev ** 2) * (post[:, k - 1] if k else 1.0) + (1 - a.alfa) * np.maximum(post[:, k] - 1, 0)
        g = prio / (1 + prio)
        g = np.maximum(g, floor)
        G[:, k] = g
        prev = g
    # suavizado (anti ruido musical): 3 bins en frecuencia, 3 cuadros en tiempo
    G = uniform_filter1d(G, 3, axis=0)
    G = uniform_filter1d(G, 3, axis=1)
    # agudos (> 4 kHz): suavizado temporal extra contra el 'ruido musical'
    hi = f > 4000
    G[hi] = uniform_filter1d(G[hi], 5, axis=1)
    # La voz llega a tener armónicos fuertes: si la SNR a posteriori es alta, ganancia ~1 (no tocar)
    G = np.where(post > 30, np.maximum(G, 0.98), G)
    return np.clip(G, 10 ** (a.piso / 20), 1.0)

G = wiener_gain(Pm)
# Proteger la MÚSICA (pad de fondo, líneas tonales < 1 kHz): bins tonales del espectro de las pausas quedan intactos.
pz = (lvl < speech_med - 25) & (lvl > -110)
prot = np.zeros(len(f), bool)
if pz.sum() >= 10:
    Sp = 10 * np.log10(Pm[:, pz].mean(1))
    tonal = (Sp - median_filter(Sp, size=9, mode="nearest") > 6) & (f < 1000) & (f > 40)
    for i in np.where(tonal)[0]:
        prot[max(0, i - 2): i + 3] = True
    G[prot] = 1.0
# Proteger los EFECTOS de transición (whoosh: 14 cuadros desde 7 antes de cada escena; +2 cuadros de portada).
sfx_s = 0.0
if a.storyboard:
    sbj = json.load(open(a.storyboard))
    if sbj.get("sfx") is not False:
        start, starts = 0, []
        for e in sbj["escenas"]:
            starts.append(start); start += max(15, round((e.get("dur") or 4) * 30))
        keep = np.zeros(G.shape[1])
        for fr in starts[1:]:
            t0 = (fr - 7 + 2) / 30 - 0.03; t1 = (fr + 7 + 2) / 30 + 0.03
            keep[(t + a.offset >= t0) & (t + a.offset <= t1)] = 1.0
        sfx_s = float(keep.sum() * HOP / sr)
        keep = uniform_filter1d(keep, 9)          # bordes suaves (~0,1 s), sin saltos de ganancia
        G = G + (1.0 - G) * keep[None, :]
y = np.zeros_like(x)
for ch in range(x.shape[1]):
    _, Z = stft(x[:, ch])
    y[:, ch] = istft(Z * G)

def medir(s):
    _, Z = stft(s.mean(1)); P = np.abs(Z) ** 2 + 1e-20
    l = 10 * np.log10(P.sum(0))
    g = gap[: P.shape[1]]; sp = (lvl > speech_med - 6)[: P.shape[1]]
    hf = (f > 1000)
    return {
        "pausas_dbfs": round(float(10 * np.log10(P[:, g].sum(0).mean())), 1),
        "pausas_sobre1k_dbfs": round(float(10 * np.log10(P[hf][:, g].sum(0).mean())), 1),
        "voz_dbfs": round(float(10 * np.log10(P[:, sp].sum(0).mean())), 1),
        "tono_111hz_db": round(float(10 * np.log10(P[np.argmin(abs(f - 111))].mean())), 1),
        "tono_393hz_db": round(float(10 * np.log10(P[np.argmin(abs(f - 393))].mean())), 1),
    }

antes, despues = medir(x), medir(y)
# Fidelidad de la voz: diferencia espectral media (dB) en cuadros de voz, 100 Hz - 8 kHz
_, Zx = stft(x.mean(1)); _, Zy = stft(y.mean(1))
sp = lvl > speech_med - 6
band = (f > 100) & (f < 8000)
sx = 10 * np.log10(np.abs(Zx[band][:, sp]) ** 2 + 1e-20).mean(1)
sy = 10 * np.log10(np.abs(Zy[band][:, sp]) ** 2 + 1e-20).mean(1)
peak = np.abs(y).max()
if peak > 0.999:
    y *= 0.999 / peak
w.write(a.out, sr, (np.clip(y, -1, 1) * 32767).astype(np.int16))
print(json.dumps({"archivo": a.inp, "pausas_usadas_s": round(float(gap.sum() * HOP / sr), 1),
                  "antes": antes, "despues": despues,
                  "reduccion_ruido_pausas_db": round(antes["pausas_dbfs"] - despues["pausas_dbfs"], 1),
                  "cambio_espectral_voz_db_medio": round(float(np.mean(np.abs(sx - sy))), 2),
                  "cambio_nivel_voz_db": round(despues["voz_dbfs"] - antes["voz_dbfs"], 2),
                  "bins_musica_protegidos": int(prot.sum()), "efectos_protegidos_s": round(sfx_s, 1), "parametros": {"piso_db": a.piso, "sobre": a.sobre, "alfa": a.alfa}}, ensure_ascii=False))
