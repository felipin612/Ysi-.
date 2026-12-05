# Audio limpio V010 (05/12/2026)

Pedido de Felipe (correo 05/12 19:16): quitar el zumbido/ruido de fondo de las voces de todos los videos programados en Buffer.

- `<ID>_limpio.mp4`: mismo video bit a bit (pista de video copiada, mismos 30 fps, mismos cuadros), solo la pista de audio limpia.
  AAC 192 kb/s en los cortos (originales 110-190 kb/s) y 128 kb/s en L003 (igual al original; con más tasa pasaba los 100 MB de GitHub).
- `comparacion/`: espectrogramas antes (arriba) y después (abajo), 4 s de cada corto.
- `muestras/`: 12 s antes/después de S007 y S010 en MP3.
- `informes/`: medidas por video (reducción del piso de ruido por banda, cambio de energía de la voz por banda).
- Originales intactos: rama `publicar` y releases `p-<ID>`.

ESTADO: NO publicados. Les falta GATE PASS formal (R08 necesita la carpeta de voz del runner de Actions). Ver data/events del 05/12.
Herramienta: `pipeline/limpiar_audio.py` en main.
