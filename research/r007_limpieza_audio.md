# r007 · Limpieza del ruido de fondo de las voces (05/12/2026)

Pedido: correo de Felipe 05/12 19:16 ("todas las voces tienen un zumbido de fondo que se escucha mientras las personas hablan").

## Diagnóstico (medido en cada video, no a oído)
Videos programados en Buffer al 05/12 22:40: S007, S008, S009, S010, S011 (cortos) y L003 (largo), 13 publicaciones.

- El ruido es un **soplido de banda ancha** (80 Hz–12 kHz, planitud espectral 0,55–0,63) que viene pegado a cada frase que genera Chatterbox: aparece cuando empieza la frase y se corta de golpe al terminar. Por eso se oye "mientras hablan".
- Nivel del ruido: unos 34–35 dB por debajo de la voz en S008–S011 y L003, unos 44 dB en S007 (hecho con otra voz). Las referencias de voz están 20 dB más limpias: el ruido lo agrega la síntesis y lo sube la normalización a -15 LUFS.
- No hay tonos de red (50/60 Hz) ni el pitido de 12 kHz del 05/12 (sin líneas tonales persistentes).
- La música (`pad_ambar.wav`, acorde suave con líneas en 105–393 Hz) está en S007 y se oye en las pausas. El whoosh de transición es un ruido filtrado a propósito (efecto de diseño).

## Tratamiento (`pipeline/limpiar_audio.py`)
- Filtro de Wiener con decisión dirigida en STFT (2048/512, 48 kHz). El perfil de ruido se mide **en cada video** (percentil 20 por banda sobre los cuadros con señal, corregido para ruido estacionario).
- Piso de atenuación de -24 dB, más suavizado en tiempo y frecuencia (y suavizado extra arriba de 4 kHz) para evitar el sonido metálico o el "ruido musical".
- Bins de voz con SNR alta quedan intactos (ganancia ≥ 0,98).
- **Música protegida**: las líneas tonales que aparecen en las pausas por debajo de 1 kHz no se tocan.
- **Efectos protegidos**: las ventanas de los whoosh se calculan desde el storyboard y no se procesan (se respetan los fundidos de entrada y salida).
- Ganancia común L/R (canal medio), así que la imagen estéreo no cambia.
- El largo se procesa en tramos de 60 s con 3 s de margen y fundidos de 50 ms. Verifiqué que no hay clics en las uniones.
- Remux: video copiado (md5 de la pista idéntico) y AAC a 192 kb/s en los cortos, o 128 kb/s en L003 (igual al original; con más tasa pasa los 100 MB de GitHub).

## Resultados (`pipeline/limpiar_audio_verifica.py`)
| Pieza | Piso de ruido 0,5–2 / 2–5 / 5–10 kHz | Energía de la voz < 10 kHz | LUFS |
|---|---|---|---|
| S007 | −10,5 / −8,2 / −8,5 dB | ≤ 0,06 dB | −17,5 (igual) |
| S008 | −16,1 / −20,5 / −20,9 dB | ≤ 0,5 dB | −15,1 |
| S009 | −16,9 / −20,6 / −21,1 dB | ≤ 0,54 dB | −15,2 |
| S010 | −16,3 / −20,3 / −20,9 dB | ≤ 0,65 dB | −15,2 |
| S011 | −16,2 / −20,1 / −20,7 dB | ≤ 0,45 dB | −15,1 |
| L003 | −16,6 / −20,1 / −20,8 dB | ≤ 0,52 dB | −17,0 (igual) |

En las frases, lo que se quitó queda unos 30 dB por debajo de la voz y casi no se parece al espectro de la voz (correlación 0,4): es ruido, no voz. La duración y los cuadros no cambian. Los picos quedan ≤ −1,2 dBTP.

## Estado
- Los archivos están en la rama `audio-limpio`, con espectrogramas antes/después, muestras MP3 e informes por video.
- **No se reemplazaron en Buffer**: la regla 2 exige GATE PASS. Todas las reglas dan OK menos R08, que pide la firma del motor de voz en `media/<ID>/voz/_motor.json`, y esa carpeta solo existe en el runner de Actions que produjo la pieza. La voz no se regeneró, pero el control no puede comprobarlo desde la nube. No se tocó `rules.json` ni `gate.py`.
- Para reemplazarlos hace falta una decisión de Felipe (ver el informe por correo).

## Causa de fondo (para piezas nuevas)
El ruido nace en cada frase de Chatterbox. Propuesta: aplicar este mismo filtro a cada frase en `tts.py` (o a la pista de voz antes del render), para que las piezas nuevas ya salgan limpias y pasen el GATE normal. No se activó sin aprobación porque cambia el sonido de todo lo que se produzca.

## v2 (06/12/2026): DeepFilterNet3 con efectos protegidos
Revisé la v1 antes de responderle a Felipe. Mejoraba los números de las pausas, pero en el espectrograma el manto de ruido **durante** la voz casi no bajaba: lo que Felipe oye "mientras hablan". Además, la música `pad_ambar.wav` que la v1 protegía no está en ninguna de estas mezclas (explica 0,04 % de la energía).

Método nuevo (`pipeline/limpiar_audio_df.py`, workflow `audio_limpio.yml`, corre gratis en Actions):
1. Resta los efectos: los whoosh se ajustan en tiempo y ganancia siguiendo la deriva de los cortes (L003 se corre hasta 167 ms al final). Los pops se ubican a 13 cuadros de su whoosh, con la ganancia de ese whoosh × 0,22/0,30. El proceso se detiene si falta un efecto.
2. Limpia la voz con DeepFilterNet3 (48 kHz). Compara la variante sin límite con la de -30 dB y elige por DNSMOS sin bajar la calidad de voz (SIG). En las 5 piezas ganó la variante sin límite.
3. Vuelve a sumar los efectos tal cual, iguala la sonoridad (±0,1 LU) y copia el video bit a bit (md5 igual).

| Pieza | DNSMOS total | Fondo (BAK) | Voz (SIG) | Soplido entre palabras | Voz < 6 kHz | Whisper |
|---|---|---|---|---|---|---|
| S008 | 3,18 → 3,32 | 3,99 → 4,15 | 3,45 → 3,53 | −10,5 dB | ≤ 0,5 dB | mismas palabras |
| S009 | 3,27 → 3,39 | 4,00 → 4,13 | 3,54 → 3,61 | −13,8 dB | ≤ 0,6 dB | idéntico |
| S010 | 3,19 → 3,27 | 3,90 → 4,09 | 3,52 → 3,51 | −11,0 dB | ≤ 0,6 dB | mismas palabras |
| S011 | 3,13 → 3,34 | 3,89 → 4,14 | 3,42 → 3,55 | −13,0 dB | ≤ 0,6 dB | mismas palabras (solo "6"/"seis") |
| L003 | 3,21 → 3,34 | 3,98 → 4,13 | 3,49 → 3,56 | −6,4 dB | ≤ 0,4 dB | mismas palabras |

Arriba de 10 kHz la energía baja 4 a 9 dB. La voz de Chatterbox sale a 24 kHz y no tiene contenido propio arriba de 12 kHz, así que lo que hay ahí es ruido o artefacto del remuestreo.
GATE: todas las reglas OK menos R08 (firma de voz del runner). Se pidió a Felipe autorización expresa para reemplazar.
