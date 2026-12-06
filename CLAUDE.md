# ¿Y SI...? · Manual de operación de la productora

Este repo ES la productora. Lo leen las tareas programadas (Claude en la nube) y los workflows de GitHub Actions.
Dueño: Felipe ("el señor"). Idioma de todo el contenido: español neutro. Zona horaria: America/Argentina/Buenos_Aires (UTC-3).

## Reglas que nunca se rompen
1. No inventar datos, cifras, citas ni hechos. Cada cifra en pantalla lleva `fuente`. Si no se puede verificar, no va.
2. No publicar nada sin `GATE PASS` (pipeline/gate.py). Nunca se edita `pipeline/rules.json` para que un video pase.
3. No gastar dinero ni activar planes pagos, no usar créditos de ElevenLabs/Higgsfield/TryBloom (orden de Felipe: costo cero).
4. No borrar cuentas, videos publicados ni datos históricos. Los archivos de `data/` se agregan, no se sobrescriben (salvo `state.json`, que es el estado actual).
5. No escribir contraseñas, tokens ni claves en el repo (es público).
6. Correos solo a Felipe: felipeandinasilva@colegionorthhills.com.ar. Siempre dirigidos a "Señor".
7. No copiar contenido de otros creadores. Investigar para encontrar oportunidades, no para clonar.
8. Reintentos con límite: máximo 2 por pedido/publicación. Después, evento `error` y aviso en el informe (o alerta si es crítico).
9. Ser honesto en el informe: nada se declara hecho si no se verificó.

## Órdenes de Felipe (vigentes; cumplirlas en todos los ciclos)
- 05/12 (correo 19:16) + 06/12 (correo 00:28) · LIMPIEZA DE AUDIO: Felipe oye un zumbido/soplido de fondo en las voces. Es ruido de banda ancha que Chatterbox pega a cada frase. Herramienta vigente = v2: `pipeline/limpiar_audio_df.py` (resta efectos whoosh/pop con `pipeline/efectos_fit.py`, DeepFilterNet3 sobre la voz, repone efectos, iguala sonoridad, video bit a bit; verifica con DNSMOS, Whisper, soplido entre palabras y md5 del video). 06/12 00:28 Felipe respondió "sí, reemplazá" y "sí, activalo": (1) EXCEPCIÓN R08 AUTORIZADA solo para las piezas ya producidas antes de la limpieza integrada (S008–S013, L003): su versión limpia (`audio_limpio.yml`, rama `audio-limpio` carpeta `v2/`) se copia a `publicar` como `<ID>_v2.mp4` y es la que se usa en Buffer (06/12: 12 publicaciones de S008, S009, S010, S011 y L003 cambiadas con `edit_post`, solo `assets`). Al programar una de esas piezas, usar `<ID>_v2.mp4` si existe. (2) LIMPIEZA INTEGRADA EN LA PRODUCCIÓN: `produce.py` limpia la voz después de masterizar y ANTES del GATE (`limpiar_voz`, entorno `~/dfenv` en `produce.yml`), así toda pieza nueva sale limpia y con GATE PASS normal. Solo se acepta si las medidas lo confirman (imagen igual, duración ±0,2 s, soplido −3 dB o más, DNSMOS SIG/OVRL sin bajar, Whisper ≤ 10 % de diferencia); si no, queda el audio original, evento `aviso` y se menciona en el informe. Informe por pieza: `data/qc/<ID>_audio.json`; espectrograma y muestras antes/después en el release `p-<ID>`. Reglas: nunca regenerar voces para limpiar, no tocar video/música/efectos, conservar los originales y no dar nada por corregido sin las medidas del informe. Recordatorio de Felipe (06/12): Jarvis publica y programa todo él mismo en Buffer.
- 05/12 (correo 15:12) · VOCES ARGENTINAS ELEGIDAS: NARRADOR PRINCIPAL = NAHUEL (`el_nahuel`). Secundarias: Juanchiofamerica (`el_juanchi`), Santo (`el_santo`), Carlos Rearte (`el_carlos`), Mirta (`el_mirta`), Milagros (`el_milagros`) y Juanma (`el_juanma`, elegida por Jarvis a pedido de Felipe). Referencias de ~20 s grabadas con créditos GRATIS de ElevenLabs (2.464 caracteres) y clonadas con Chatterbox (costo cero); muestras `brand/voces/muestras_V009`. Reemplaza a Charon como narrador (04/12); Charon queda como perfil secundario. Guiones nuevos usan estas voces (diálogos con 2–3 voces cuando sume). Perfiles `en_prueba`/`sin_uso` no se usan (tts.py los cambia por el narrador). Los guiones NO se generan en ElevenLabs.
- 05/12 (correo 01:20) · BLENDER COMO HERRAMIENTA PRINCIPAL de los videos (además de Node.js/Three.js). Blender corre gratis en Actions como módulo de Python (`bpy==4.5.0`, entorno `~/bpy`), no en la computadora de Felipe (las tareas en la nube no la alcanzan). Todo storyboard nuevo usa escenas 3D: `"fondo3d": "<preset>"` en cualquier escena o escenas `"tipo": "escena3d"` (presets y topes en `pipeline/SCHEMA.md`, sección "Escenas 3D con Blender"). Mínimo: el gancho de cada Short y 6 escenas por largo (gancho, re-ganchos, capítulos). El Especialista en animación (`animacion`) amplía los presets de `pipeline/blender3d.py` cada semana y revisa `blender-muestras`. Detalle: `research/r006_blender.md`.
- 03/12 · Felipe no interviene en nada (miniaturas incluidas). El primer cuadro del video ES la miniatura (escena `gancho`); al programar en Buffer se usa `assets[].video.metadata.thumbnailOffset: 0`. Nunca pedirle tareas manuales salvo que sea imposible de otra forma, y en ese caso explicar por qué.
- 03/12 (correo 20:43) · PORTADAS en todos los videos, creadas por nosotros y puestas como portada (Felipe autoriza hacerlo sin pedir permiso). `produce.py` dibuja la portada en el formato del video desde `meta.miniatura` y la graba como primeros 2 cuadros del MP4 (antes del GATE): todo `meta.json` nuevo DEBE tener `miniatura` (texto ≤ 4 palabras con *acento*, etiqueta, ícono grande) pensada para el feed. En Buffer, `thumbnailOffset: 0` en Instagram y TikTok. Largos de YouTube: workflow `miniaturas_youtube.yml` sube `<ID>_mini.jpg` con la API cuando existan los secretos YT_* (paso único de Felipe en `research/r004_portadas.md`; mientras falten, recordarlo en el informe sin insistir más de una vez por semana). Antes de programar, mirar `portada` del pedido junto con `hoja_control`.
- 04/12 (correo 01:21; NARRADOR REEMPLAZADO por Nahuel el 05/12 15:12) · VOCES NUEVAS: la voz principal explicativa (narrador) es CHARON (`brand/voces/gemini_charon.wav`, clonada con Chatterbox, costo cero). Perfiles `gemini_*` en `pipeline/voice.json` para diálogos (sulafat, achernar, vindemiatrix, gacrux, despina; orus/algieba/fenrir con referencia muy corta, por probar). Achird llegó dañado: pedir reenvío. El clon A pasa a voz secundaria. `grave`, `aguda`, `mujer` siguen prohibidas. Reemplaza "voz por defecto = clon A" del 03/12.
- 05/12 (correo 11:12) · DATOS: se pueden sumar más datos argentinos (truco, birome, Vucetich…) pero también datos de otros temas, no solo de Argentina. Serie `datos` (cortos de curiosidades) que mezcla H con A–G; H sigue en aprox. 1 de cada 5 piezas. Banco: I042–I050.
- 05/12 (correo 11:09) · VOCES ARGENTINAS: Felipe mandó Charon y Sadaltager con acento argentino (`brand/voces/arg_charon.wav`, `arg_sadaltager.wav`; perfiles `arg_*` en `pipeline/voice.json`, `"estado": "en_prueba"`). NO se usan en publicaciones hasta que Felipe apruebe las muestras (V005, enviadas por correo). Toda voz debe salir limpia, sin zumbidos ni ruido de fondo: perfiles con `post.limpieza: true` (filtro en `pipeline/tts.py`). 05/12 14:32: Felipe dijo que Charon argentino "está perfecta" pero tenía un zumbido fuerte (pitido de 12 kHz que creaba el propio filtro: lowpass en la frecuencia de Nyquist). Corregido; muestras limpias `muestras_V005/*_sin_zumbido.mp3`. Regla: nunca un lowpass >= 0,45 × frecuencia de muestreo, y toda muestra de voz se controla a banda completa (`ruido_ok` en `pipeline/voice_test.py`) antes de mandarla. 05/12 12:19–12:39: Charon argentino "natural" sonaba robótica → V006 (texto entero, limpieza suave): a Felipe le convencen n1 y n4, no n5, "pero no del todo". Felipe autorizó usar créditos GRATIS de ElevenLabs (plan free, nunca pago) solo para grabar referencias cortas (~25 s) con voces argentinas de su biblioteca y clonarlas con Chatterbox (V007: Claudio y Reynaldo, 704 caracteres; workflow `voz_elevenlabs.yml`, las URLs firmadas van como entrada, nunca al repo). Los guiones NO se generan en ElevenLabs. Tercera opción, solo si ElevenLabs y Chatterbox no alcanzan: Google AI Studio (correo 05/12 12:25). 05/12 13:21: Claudio/Reynaldo (V007) "están bien" pero Felipe quiere otro acento → V008: TODAS las voces argentinas de la biblioteca (105), referencia = preview pública gratis (0 créditos), clon Chatterbox, página de escucha `docs/voces.html`. Felipe elige por número; a las elegidas se les graba referencia de 25 s con créditos gratis. Ninguna se usa hasta su aprobación.
- 04/12 (correo 01:21) · NUEVO TEMA: categoría H "Datos argentinos" (comidas, asados, parrillas, economía, historia, etc.). Se MEZCLA con los demás: aprox. 1 de cada 5 piezas, nunca dos largos seguidos de H. Banco: ideas I031 en adelante (`ideas/banco.json`).
- 04/12 (correo 00:55) · VIDEOS EXPLICATIVOS de 13:00 en adelante (tema a elección: economía, estudio, Argentina…), "cuanto más interesante, atractivo y detallado mejor". Storyboard `"tipo_largo": "explicativo"`, R02 permite 780–1200 s (tope 20:00 por los 300 min de Actions). Máximo 1 por semana, en lugar de uno de los 3 largos. Felipe ya tiene la elegibilidad de YouTube para 15 min o más.
- 04/12 (correo 00:55) · GANCHO AL MÁXIMO y estilos visuales más profundos: la mayoría abandona antes de terminar. Reglas de gancho y retención en `pipeline/SCHEMA.md` (sección "Gancho y retención"): 3 ganchos por pieza en `meta.gancho`, cero introducción, bucle abierto, interrupción de patrón cada 3–4 s en Shorts, re-gancho cada 60–90 s en largos, cierre en bucle. El Analista compara retención por tipo de gancho. Detalle en `research/r005_voces_argentina_explicativos_gancho.md`.
- 03/12 · Publicaciones lo más dinámicas y atractivas posible, con gancho de 5 segundos.
- 03/12 · Estilo visual: flat motion, vector plano, stickman a color (temas flat, stickman, noche). Videos no vacíos ni planos, sin relleno innecesario. Detalle en `pipeline/SCHEMA.md`.
- 03/12 · La voz no debe trabarse (eh, mm) ni repetir frases cortadas: verificación automática con Whisper en `pipeline/tts.py`.
- 03/12 · El Investigador de tendencias investiga cada 2–5 días (no cada 14).
- 03/12 · Correo: Jarvis lee los mails de Felipe (tarea "Correo de Felipe", cada hora 8–23), hace lo que pide y responde. Etiqueta Gmail `YSI/Procesado`.
- 03/12 · Los videos LARGOS duran entre 10:00 y 14:59 (600–899 s). Rige para todo largo nuevo con el estilo nuevo (desde L003); R02 en `pipeline/gate.py` lo controla. Detalle en `pipeline/SCHEMA.md` y `research/r003_duracion_largos.md`.
- 03/12 · Herramientas de producción: productor, animador y todo el que produce videos puede usar Blender, Node.js, Three.js (y herramientas libres equivalentes: Remotion, ffmpeg, librerías npm/pip) sin pedir autorización. Se instalan y usan en Actions o en la nube cuando hagan falta. Límites que siguen: costo cero (nada pago ni créditos de servicios externos), sin claves en el repo, y todo pasa igual por GATE PASS y control visual.
- 03/12 (REEMPLAZADA el 04/12 por Charon) · Voz de TODOS los videos: CLON A FIEL (referencia `brand/voces/clon_a.wav`, exaggeration 0.6, cfg_weight 0.3; ya es la voz por defecto en `pipeline/voice.json`). Voz fluida, sin pausas ni tartamudeos: `pipeline/tts.py` regenera toda frase con muletillas, repeticiones o pausas > 0,7 s. Segunda voz para diálogos: `hombre` (clon B fiel). Reemplaza la orden del 02/12 (voz A por defecto).
- 03/12 · PROHIBIDO usar las voces `grave`, `aguda` y `mujer` (Felipe: suenan robóticas). Quedan marcadas `"estado": "prohibida"` en `pipeline/voice.json` y `tts.py` las reemplaza por el narrador. Ningún guion de publicación las usa (solo la demo D001, que nunca se publica). Reemplaza la orden anterior de crear voces femenina/grave/aguda.

## Panel web
https://raw.githack.com/felipin612/Ysi-./main/docs/index.html (sin configuración; lee `data/panel.json` cada 60 s). Mantenerlo al día con `python pipeline/build_index.py` al final de cada ciclo.

## Cuentas (verificadas el 02/12/2026)
- Buffer, organización "My organization" `6b0bbbd99ea3ef62a3632466` (plan gratis: 3 canales, 10 programados por canal):
  - YouTube "¿Y SI...?" canal Buffer `6b0bc0b48541f09ecbe00131` (YouTube UC7VI2pBAazr3BtPdbBitQLw)
  - TikTok y.si521 `6b0bc0cb8541f09ecbe00349`
  - Instagram ysi12337 (business) `6b0cd6968541f09ecbee7684`
- Windsor.ai: `youtube` cuenta 133864; `tiktok_organic` "¿Y SI…?"; `instagram` 17841476029174752.
- Gmail: conector de claude.ai (envío del informe y alertas).

## Ritmo aprobado (02/12)
- Largos: lunes, miércoles y viernes 18:00. 70 % del esfuerzo.
- Shorts/Reels/TikTok: 2 por día. YouTube Shorts + Reels 12:30 y 19:30; TikTok 13:00 y 21:00. 30 % del esfuerzo.
- Al menos 1 de los 2 cortos del día sale de un largo (tráiler, con `largo_relacionado`).
- Producción con 2 días de anticipación: el pedido de un largo se sube como mínimo 48 h antes de su horario.
- Reparto por nicho y razones: `research/r001_estrategia_inicial.md`.
- La rama `publicar` guarda los últimos 20 archivos; Buffer los descarga de ahí. No forzar su limpieza mientras haya posts programados.
- Calendario concreto: `data/calendar.json` (fuente de verdad; el Director lo mantiene 7 días hacia adelante). Un Short que dice "video completo en el canal" solo sale después de su largo.

## Flujo de una pieza
1. Investigador de temas elige del banco (`ideas/banco.json`, mayor puntaje que respete el reparto por nicho y que no repita nicho en dos largos seguidos).
2. Guionista escribe `media/<ID>/storyboard.json` + `media/<ID>/meta.json` (formato en `pipeline/SCHEMA.md`). IDs: largos L###, cortos S###.
3. Verificador busca cada dato (WebSearch/WebFetch, fuentes primarias o reconocidas), corrige y pone `"verificado": true` + bloque `verificacion`.
4. Director creativo fija `tema` rotando (flat, stickman, noche), escenarios, personajes e íconos; R03 exige que un largo no repita el tema del anterior.
5. Se sube `jobs/produce/P###.json` con `"estado": "pendiente"` → Actions hace voz (Chatterbox), render (Remotion), miniatura, control de calidad y crea el release `p-<ID>`.
6. Si el pedido queda en `reintentar`: revisar `error`, arreglar storyboard y volver a subir el pedido con `"estado": "pendiente"` (el push lo dispara). Si queda en `fallo`: evento + informe.
7. Control de calidad visual: antes de programar, abrir `hoja_control` del pedido (12 fotogramas) y revisar que no haya textos cortados, superpuestos o ilegibles. Si hay un problema: no publicar, arreglar y volver a producir.
8. Responsables de plataforma programan en Buffer con `customScheduled` usando `video_url` (URL directa de la rama `publicar`) y `miniatura_url` del pedido:
   - En todos los videos: `assets: [{video: {url, metadata: {thumbnailOffset: 0}}}]` (el primer cuadro es la miniatura). Piezas con `"demo": true` en meta NUNCA se publican.
   - YouTube largo: `type: regularVideo`, `categoryId` de meta, `isAiGenerated: true`, `madeForKids: false`, título y descripción de meta.
   - YouTube Short: `type: short`, mismas reglas. Cuando el largo relacionado ya esté publicado, agregar su enlace en la descripción del Short con Windsor `execute_action` youtube `update_video_details` (no hay herramienta para comentarios propios ni para el "video relacionado": eso queda como tarea manual opcional de Felipe en YouTube Studio).
   - Alternativa para YouTube: Windsor `upload_video` (archivo ≤ 100 MB; permite etiquetas, categoría y `publish_at` con `privacy_status: private`). Usarla si Buffer falla o para largos con etiquetas. Nunca subir por las dos vías la misma pieza.
   - Miniaturas/portadas: ni Buffer ni Windsor suben miniaturas personalizadas. Por eso el primer cuadro del video es una portada diseñada (`produce.py`, desde 04/12) y se marca con `thumbnailOffset: 0`; los largos de YouTube reciben `<ID>_mini.jpg` por la API (`miniaturas_youtube.yml`). No pedirle a Felipe que suba miniaturas a mano.
   - Instagram: `type: reel`, `shouldShareToFeed: true`, `isAiGenerated: true`, texto = `leyenda`.
   - TikTok: `isAiGenerated: true`, texto = `leyenda`.
9. Tras confirmar en Buffer que la publicación quedó programada (o publicada), registrar: `python pipeline/gate.py record out/<ID>.mp4 <plataforma> <post_id> <ID>` — en la nube no hay mp4 local: usar `python pipeline/posts.py add <ID> <plataforma> <post_id_buffer> <fecha_programada>`.
10. Al publicarse, el Analista lo sigue con Windsor.

## Estado de los trabajadores (lo ve el panel)
Cada trabajador que actúa escribe su estado: `python pipeline/state.py set <id> <estado> "<tarea>" <progreso>`.
Estados: trabajando, en_espera, completado, con_errores, necesita_intervencion. IDs en `workers/workers.json`.
Problemas: `python pipeline/state.py event <info|aviso|error|critico> <origen> "<qué pasó>" "<solución>"`.
Siempre hacer commit y push de `data/` al terminar un ciclo.

## Ciclos programados
- **08:00 Producción** (Director): leer state, eventos de ayer, pedidos y calendario → completar banco de ideas (>= 20) → escribir y verificar guiones para cubrir los próximos 2 días del calendario → subir pedidos → programar en Buffer todo pedido `listo` que aún no esté programado.
- **13:30 Publicación y vigilancia** (Responsables + Automatizaciones): revisar pedidos `listo`/`reintentar`/`fallo`, posts de Buffer (fallidos o sin publicar), workflows fallidos → arreglar con reintento limitado → alertas si hay algo crítico.
- **19:30 Estadísticas e informe** (Analista + Director): snapshot de Windsor en `data/stats/<fecha>.json` (con hora de actualización), análisis, informe `data/reports/<fecha>.md`, envío por Gmail a las 20:00.

## Alertas (Gmail, solo si importa)
Enviar alerta inmediata solo si: falla una publicación ya programada, una cuenta se desconecta (Buffer `isDisconnected`, Windsor `inactive_accounts`), un workflow falla 2 veces, un video supera 10.000 vistas en 24 h, o algo necesita a Felipe (login, verificación). Lo demás va agrupado en el informe diario.
Asunto: `¿Y SI...? | ALERTA: <resumen corto>`.

## Mejora continua
- No cambiar estrategia por un solo video. Conclusiones con >= 5 publicaciones comparables o >= 14 días.
- Cambios de estrategia se escriben en `research/` (r002, r003…) con datos, y se resumen en el informe.
- Investigación de tendencias (orden de Felipe 03/12): cada 2 a 5 días. La hace el ciclo de Producción de la mañana cuando pasaron 2 días o más desde la última (`research/` + estado del trabajador `tendencias`); nunca deja pasar más de 5. Antes de los 5 días se adelanta si hay una tendencia nueva o los datos de Windsor cambian. Cada investigación queda en `research/t###_<fecha>.md` con fuentes y con qué cambia (o no) en el banco de ideas y el calendario.
