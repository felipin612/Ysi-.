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
M0077 · regla · voces · Plan Creator de ElevenLabs autorizado
   Felipe autorizó Creator (22 USD/mes, 121k créditos). Él se suscribe; clave como secreto ELEVENLABS_API_KEY. Nunca pasar del cupo ni comprar extra sin orden escrita. Pendiente: Felipe define voces y cuánto se hace de cada cosa.
   fuente: chat 13/12 16:10 · registrada 2026-12-13T15:59
M0088 · regla · voces · Voces con el conector de ElevenLabs
   Felipe: 'editá las voces y utilizá el CONECTOR DE ELEVENLABS'. La narración se genera con creative_generate_speech (una frase por llamada, eleven_multilingual_v2, generations_count 1, Marcos/Juanchi) antes de subir el pedido; voz_conector.yml baja los mp3 a media/<ID>/voz_el y tts.py los usa. No depende del secreto ELEVENLABS_API_KEY. Cupo: account_get_usage antes, créditos reales en data/elevenlabs_uso.json.
   fuente: correo 14/12 09:20 · registrada 2026-12-14T09:30
M0113 · regla · voces · Narrador Marcos; temas argentinos Martin
   Narrador general = el_marcos. Temas argentinos (categoría H o acento argentino) = el_martin (Martin - Customer Service, 9FG0AH71kXEuvM9IJg7u, cordobés; asignado por assemble.py vía narrador_ar). Juanchi pasa a secundaria. Otras elegidas solo con más personas. Pendiente: Felipe aclara si 'y etc' amplía el uso de Martin.
   fuente: correo 16/12 20:20 · registrada 2026-12-16T20:48
M0189 · regla · voces · Respetar el ritmo de cada voz de ElevenLabs
   Shorts: respetar el ritmo de Marcos (pausas, preguntas, énfasis). Largos: voz nueva que Felipe agregó, con su ritmo. No recortar el estilo de la voz. Palabras cortadas: cola de tts.py subida a 0,24 s.
   fuente: correo 24/12 20:31 · registrada 2026-12-24T21:03
M0191 · regla · voces · Ritmo de voz respetado en todas las voces y videos
   El ritmo propio de cada voz (pausas, preguntas, énfasis, estilo) se respeta en TODAS las voces y en TODOS los videos/Shorts, no solo Marcos ni S054/L009.
   fuente: correo 24/12 21:04 · registrada 2026-12-24T21:32
M0192 · regla · voces · Voz del largo: Luca
   Felipe no recuerda la voz nueva y delegó (utiliza la que mejor quede); L009 usa Luca - Surprising Facts (tPj27q4aRdkqwcZ2tKGY), no Nestor ni Jacob.
   fuente: correo 25/12 01:41 · registrada 2026-12-24T23:02
M0219 · regla · voces · HUSS es de Felipe, usarlo tal cual
   El sonido HUSS HUSS HUSS es creación de Felipe; usarlo tal cual (brand/sfx/huss_felipe.wav), no sintetizar otro.
   fuente: correo 26/12 21:14 · registrada 2026-12-26T21:32

## preferencia
M0089 · preferencia · voces · Método: bajar audios del conector vía Actions
   La nube de Claude no puede bajar de elevenlabsusercontent.com (proxy 403); GitHub Actions sí. Se pasa sesion/generacion/firma de cada URL firmada como entrada de voz_conector.yml (vencen ~3 h, nunca al repo). Funcionó: 48/48 frases. Costo real ≈ 320 créditos por Short de 40 s (no 950).
   fuente: ciclo correo 14/12 · registrada 2026-12-14T09:30

## puntual
M0076 · puntual · voces · Voz de ATOM: pedir nombre de la voz de biblioteca
   Felipe pidió usar la voz de ATOM. No se puede identificar ni se clona de sus reels. Si Felipe da el nombre de la voz de la biblioteca de ElevenLabs, se usa esa (preview gratis + Chatterbox o plan pago si lo autoriza).
   fuente: correo 13/12 15:50 · registrada 2026-12-13T15:50
M0078 · puntual · voces · 8 voces de ElevenLabs elegidas por Felipe (13/12)
   Lista con voice_id en brand/voces/elevenlabs_elegidas.json: Marcos (peninsular), Mauricio, Juan, Juanchi (argentinos), Antonio, Fernando Martínez, Mark, Antony (latinos). Falta: cuál es narrador y roles; reparto Shorts/largos con el cupo Creator.
   fuente: chat 13/12 16:17 · registrada 2026-12-13T16:17
M0190 · puntual · voces · Rehacer voz de S054 y L009
   Pendiente: identificar la voz nueva de Felipe (Nestor o Jacob candidatas), L009 sin voz_el.
   fuente: correo 24/12 20:31 · registrada 2026-12-24T21:03

## conocimiento
M0075 · conocimiento · voces · Consumo de voz y planes ElevenLabs (13/12)
   Short ~790 caracteres, largo ~12.800; mes ~214 mil (~250 mil con regrabaciones). Planes: Starter 6 USD/30k, Creator 22 USD/121k, Pro 99 USD/600k; 1 crédito/carácter (v2/v3/v4), 0,5 Flash/Turbo por API. Todo con calidad = Pro; solo Shorts = Creator. Sin autorización de gasto: Chatterbox.
   fuente: correo 13/12 15:50 · registrada 2026-12-13T15:50
M0082 · conocimiento · voces · Felipe suscripto al Creator y clave cargada (13/12)
   Felipe dice que ELEVENLABS_API_KEY está en GitHub y que está suscripto. No se puede verificar desde la nube (la API de secretos está bloqueada): se confirma en el primer log de producción ('toma ElevenLabs').
   fuente: chat 13/12 16:40 · registrada 2026-12-13T16:26

## decision
M0021 · decision · voces · Búsqueda de voces de GitHub cancelada
   Se siguen usando las voces argentinas actuales; no cambiar Chatterbox.
   fuente: correo 06/12 13:36 · registrada 2026-12-10T18:54
M0071 · decision · voces · No clonar la voz de @proyecto_atom
   Felipe pidió usar sus voces de referencia; su web no nombra la voz y clonar audio de sus reels es copiar a otro creador (regla 7). Ofrecido: seguir con Nahuel o voz latina neutra de la biblioteca pública de ElevenLabs (preview gratis + Chatterbox) con muestras. Narrador sigue Nahuel hasta respuesta.
   fuente: correo 13/12 14:45 · registrada 2026-12-13T15:37
M0211 · decision · voces · Voz del estilo pueblo de bloques: Santiago
   Confirmada por medición, no a oído: misma frase, variación de tono 2,9 semitonos (Santiago) contra 6,1 (Rada). stability 0,70, style 0, speed 1,0. Primera pieza S059, 29/12 16:00 IG y TikTok.
   fuente: ciclo Producción 26/12, orden C005 · registrada 2026-12-26T08:11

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
M0087 · error · voces · ELEVENLABS_API_KEY vacía en Actions (P026)
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: ciclo Producción 14/12 · registrada 2026-12-14T09:14
M0176 · error · voces · 403 al bajar los mp3
   qué: Bajar las voces del conector con voz_conector.yml
   falló: 403 al bajar los mp3
   causa: Se usó generation_links[].download_url: su firma incluye response-content-disposition, que el workflow no pone en la URL
   solución: Usar media[].url de creative_get_flow_run_status (firma sin parámetros extra)
   la próxima: Para voz_conector.yml tomar siempre media[].url. Y no disparar dos veces seguidas: el grupo de concurrencia cancela la corrida que espera; si hay dos Expires distintos, disparar la segunda cuando termina la primera.
   fuente: ciclo Producción 23/12 · registrada 2026-12-23T08:08
M0198 · error · voces · Los Shorts salían acelerados y con finales cortados
   qué: Conservar el ritmo de las voces de ElevenLabs
   falló: Los Shorts salían acelerados y con finales cortados
   causa: voice.json tempo 1,12 (9:16) y 1,06 (16:9) aplicaba atempo a todas las voces; además cola de 0,09 s
   solución: tempo 1,0, speed 1,0 y corte por energía en tts.py (limites_sonido)
   la próxima: No tocar tempo; con la voz a su ritmo, frases de Short de hasta 75 caracteres
   fuente: ciclo Producción 25/12 · registrada 2026-12-25T08:40
M0214 · error · voces · La voz metió un balbuceo después de 'fue'; el pedido salió listo igual
   qué: Toma s06 de S057 con el conector
   falló: La voz metió un balbuceo después de 'fue'; el pedido salió listo igual
   causa: Alucinación de eleven_multilingual_v2; tts.py acepta la toma del conector aunque Whisper dude
   solución: Frase con otro texto, una sola toma nueva (31 créditos)
   la próxima: Leer 'oido' de verificacion_voz en cada frase antes de programar; si aparecen palabras que no están en el guion, reescribir la frase y generar una toma
   fuente: ciclo Producción 26/12 · registrada 2026-12-26T08:32

## metodo
M0080 · metodo · voces · tts.py: ElevenLabs con tope y respaldo Chatterbox
   Con ELEVENLABS_API_KEY y cupo (tope 112k/mes en data/elevenlabs_uso.json) genera en ElevenLabs (máx. 2 tomas); si no, Chatterbox clonando la muestra pública de la misma voz (se descarga en Actions).
   fuente: ciclo 13/12 · registrada 2026-12-13T16:22
M0096 · metodo · voces · Conector ElevenLabs: usar media[].url para voz_conector
   En creative_get_flow_run_status, las URLs de media[].url no llevan response-content-disposition y su Signature es la que espera voz_conector.yml (download_url sí la lleva). Pedir el estado en tandas de ≤14-20 sesiones (la respuesta se guarda en archivo). Costo real: ~0,5 crédito por carácter (48 frases de Shorts = 1437 créditos ≈ 360 por Short).
   fuente: ciclo Producción 15/12 · registrada 2026-12-15T08:09
M0106 · metodo · voces · Conector ElevenLabs: 2 Shorts = 25 frases, 696 créditos
   Flujo 16/12 sin fallas: create_flow, 25 creative_generate_speech (Marcos, multilingual_v2, 1 toma), 2 consultas de estado (≤13 sesiones), regex sobre media[].url sin response-content-disposition, voz_conector.yml 25/25. ~350 créditos por Short.
   fuente: ciclo Producción 16/12 · registrada 2026-12-16T08:01
M0119 · metodo · voces · Conector ElevenLabs acepta voice_settings
   17/12: creative_generate_speech aceptó model_parameters.voice_settings (stability 0.4, similarity_boost 0.8, style 0.35, use_speaker_boost, speed 1.04) con eleven_multilingual_v2. 23 frases (S042 Marcos, S043 Martin) = 963 créditos reales; 2 consultas de estado, voz_conector 23/23.
   fuente: ciclo Producción 17/12 · registrada 2026-12-17T08:07
M0126 · metodo · voces · Conector ElevenLabs 18/12: 26 frases, 929 créditos
   create_flow + 26 creative_generate_speech (Martin S044, Marcos S045, voice_settings) + 2 consultas de estado (13 sesiones c/u); URL firmada en media[].url (Expires/KeyName/Signature) → voz_conector.yml 26/26 en ~30 s. ~465 créditos por Short.
   fuente: ciclo Producción 18/12 · registrada 2026-12-18T08:03
M0136 · metodo · voces · Conector ElevenLabs 19/12: 27 frases, 886 créditos
   create_flow + 27 creative_generate_speech (Marcos, multilingual_v2, voice_settings 16/12, 1 toma) + 2 consultas de estado (13 y 14 sesiones); media[].url → voz_conector.yml 27/27. ~443 créditos por Short; total del mes 6386 de 124532.
   fuente: ciclo Producción 19/12 · registrada 2026-12-19T08:05
M0149 · metodo · voces · voz_conector: usar media[].url del estado del flow
   En creative_get_flow_run_status, generation_links[].download_url y generations[].content_url traen response-content-disposition dentro de la firma; la URL limpia (Expires/KeyName/Signature) está en media[].url. De ahí salen sesión/generación/firma para voz_conector.yml. 20/12: 28 frases bajadas sin fallas.
   fuente: ciclo Producción 20/12 · registrada 2026-12-20T08:12
M0200 · metodo · voces · Muchas frases por el conector: listas de 17
   creative_add_flow_list_node (texto, hasta 17 frases) + creative_add_flow_node tts con connect_from (devuelve error de esquema pero crea el nodo; ver ids con creative_get_flow) + creative_run_flow_nodes de a una lista cada 25 s. Con 51 da 429 y no cobra. Un solo creative_get_flow_run_status con todas las sesiones alimenta voz_entradas.py. L009: 105 frases, 6.014 créditos.
   fuente: ciclo Producción 25/12 · registrada 2026-12-25T08:40
M0227 · metodo · voces · Voces de Shorts con listas
   creative_add_flow_list_node (11 frases) + creative_add_flow_node tts con connect_from (devuelve error de esquema pero el nodo queda; el id sale con creative_get_flow label_contains) + creative_run_flow_nodes: 22 frases de 2 Shorts en 2 corridas, sin 429.
   fuente: ciclo Producción 28/12 · registrada 2026-12-28T08:16

## Archivo (reemplazadas, archivadas, vencidas)
- M0079 [reemplazada → M0113] Narrador Marcos; temas argentinos Juanchi
- M0195 [reemplazada → M0211] Voz distinta para el estilo Roblox
- M0017 [reemplazada → M0079] Narrador principal: Nahuel
