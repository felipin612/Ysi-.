<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · voces

## regla
M0018 · regla · voces · Voces prohibidas
   Prohibido usar grave, aguda y mujer (suenan robóticas).
   fuente: correo 03/12 · registrada 2026-12-10T18:54
M0019 · regla · voces · Voz fluida
   Sin muletillas (eh, mm), repeticiones ni pausas > 0,7 s: tts.py regenera la frase (verificación con Whisper).
   fuente: correo 03/12 · registrada 2026-12-10T18:54
M0020 · regla · voces · Limpiar el audio de cada video antes de subirlo
   Ninguna pieza se programa en Buffer si data/qc/<ID>_audio.json no dice aceptada: true. Si la limpieza integrada falla, correr audio_limpio.yml (v4). Nunca regenerar voces para limpiar ni tocar video/música/efectos.
   fuente: correos 05/12 19:16, 06/12 00:28, 09/12 19:50 · registrada 2026-12-10T18:54

## preferencia
M0017 · preferencia · voces · Narrador principal: Nahuel
   Narrador = Nahuel (el_nahuel, clon Chatterbox). Secundarias: el_juanchi, el_santo, el_carlos, el_mirta, el_milagros, el_juanma. Diálogos con 2–3 voces cuando sume. Los guiones no se generan en ElevenLabs.
   fuente: correo 05/12 15:12 (reemplaza Charon 04/12 y clon A 03/12) · registrada 2026-12-10T18:54

## decision
M0021 · decision · voces · Búsqueda de voces de GitHub cancelada
   Se siguen usando las voces argentinas actuales; no cambiar Chatterbox.
   fuente: correo 06/12 13:36 · registrada 2026-12-10T18:54
M0071 · decision · voces · No clonar la voz de @proyecto_atom
   Felipe pidió usar sus voces de referencia; su web no nombra la voz y clonar audio de sus reels es copiar a otro creador (regla 7). Ofrecido: seguir con Nahuel o voz latina neutra de la biblioteca pública de ElevenLabs (preview gratis + Chatterbox) con muestras. Narrador sigue Nahuel hasta respuesta.
   fuente: correo 13/12 14:45 · registrada 2026-12-13T15:37

## error
M0034 · error · voces · Zumbido de 12 kHz en las voces argentinas
   qué: Limpiar el ruido de las voces Charon argentina (V005)
   falló: Pitido fuerte de 12 kHz que Felipe escuchó
   causa: El propio filtro: lowpass en la frecuencia de Nyquist
   solución: Corregido el filtro; muestras _sin_zumbido
   la próxima: Nunca un lowpass >= 0,45 × frecuencia de muestreo; controlar toda muestra a banda completa (ruido_ok en voice_test.py) antes de mandarla
   fuente: correo 05/12 14:32 · registrada 2026-12-10T18:54
M0035 · error · voces · La limpieza integrada no se aplicaba (S014–S019)
   qué: Limpiar la voz dentro de produce.py
   falló: Salía el audio original sin limpiar y Felipe lo notó
   causa: El control rechazaba la limpieza: soplido −1,5 a −2,9 dB < 3 dB exigido
   solución: Variantes doble pasada + compuerta_residual que cumplen el control sin cambiarlo; v4 para piezas viejas
   la próxima: Revisar data/qc/<ID>_audio.json (aceptada: true) antes de programar; un aviso repetido es un error a arreglar, no a ignorar
   fuente: correo 09/12 19:50 · registrada 2026-12-10T18:54

