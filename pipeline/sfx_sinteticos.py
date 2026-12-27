#!/usr/bin/env python3
"""Genera los efectos de sonido propios de la productora (síntesis con numpy: costo cero, sin licencias de terceros).
Orden de Felipe 12/12: pops para gráficos, dings para destacar, efectos sutiles que acompañen las animaciones.
Salida: render/public/sfx/{ding,impacto,swish}.wav (mono, 48 kHz, 16 bit). pop.wav ya existía y no se toca.
Uso: python pipeline/sfx_sinteticos.py
"""
import pathlib, wave
import numpy as np

SR = 48000
OUT = pathlib.Path(__file__).resolve().parents[1] / "render/public/sfx"
rng = np.random.default_rng(612)
HUSS_FELIPE = pathlib.Path(__file__).resolve().parents[1] / "brand/sfx/huss_felipe.wav"


def t(seg):
    return np.arange(int(seg * SR)) / SR


def guardar(nombre, x, pico=0.8):
    x = x / (np.abs(x).max() + 1e-9) * pico
    fade = min(len(x), int(0.004 * SR))
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(str(OUT / f"{nombre}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def ding():
    # Campanita suave: fundamental + parciales inarmónicos de campana, ataque rápido y cola corta.
    x = t(0.55)
    s = sum(a * np.sin(2 * np.pi * f * x) * np.exp(-x * d) for f, a, d in
            [(1568, 1.0, 7.0), (3136, 0.35, 11.0), (4186, 0.18, 14.0), (2349, 0.22, 9.0)])
    return s * (1 - np.exp(-x * 900))


def impacto():
    # Golpe grave para el gancho: barrido de 120 a 45 Hz + un poco de ruido filtrado al principio.
    x = t(0.45)
    f = 45 + 75 * np.exp(-x * 18)
    fase = 2 * np.pi * np.cumsum(f) / SR
    cuerpo = np.sin(fase) * np.exp(-x * 7.5)
    ruido = rng.standard_normal(len(x)) * np.exp(-x * 60)
    ruido = np.convolve(ruido, np.ones(24) / 24, mode="same")
    return cuerpo + 0.5 * ruido


def swish():
    # Desplazamiento de aire MUY corto y suave (0,22 s), distinto del whoosh viejo que Felipe sacó el 06/12:
    # ruido con filtro que sube de ~800 Hz a ~3 kHz y envolvente en campana.
    x = t(0.22)
    n = rng.standard_normal(len(x))
    out = np.zeros_like(n)
    y1 = y2 = 0.0
    for k in range(len(n)):
        fc = 800 + 2200 * (k / len(n))
        a = np.exp(-2 * np.pi * fc / SR)
        y1 = (1 - a) * n[k] + a * y1
        y2 = (1 - a) * y1 + a * y2
        out[k] = y1 - y2
    env = np.sin(np.pi * x / x[-1]) ** 2
    return out * env



def huss():
    # Respiración propia del estilo pueblo de bloques (26/12, C005): "h" grave de aire que cierra en "s". Sintetizada, no sale de ningún audio ajeno.
    x = t(0.36)
    esp = np.fft.rfft(np.random.default_rng(2612).standard_normal(len(x)))
    f = np.fft.rfftfreq(len(x), 1 / SR)
    banda = lambda c, a: np.fft.irfft(esp * np.exp(-0.5 * ((f - c) / a) ** 2), len(x))
    h, s = banda(900, 420) + 0.5 * banda(1900, 500), banda(5200, 1100)
    k = np.clip((x - 0.14) / 0.12, 0, 1)
    env = np.minimum(1, x / 0.05) * np.exp(-np.maximum(0, x - 0.2) * 14)
    return (h / np.abs(h).max() * (1 - k) + 0.6 * s / np.abs(s).max() * k) * env


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    guardar("ding", ding(), 0.7)
    guardar("impacto", impacto(), 0.9)
    guardar("swish", swish(), 0.6)
    if not (HUSS_FELIPE).exists():   # 27/12: el "huss" es de Felipe y se usa tal cual (brand/sfx/huss_felipe.wav); la síntesis queda solo de respaldo
        guardar("huss", huss(), 0.7)
    print("ok", sorted(p.name for p in OUT.glob("*.wav")))
