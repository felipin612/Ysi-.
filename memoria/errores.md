<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Errores y correcciones (lo que salió mal y cómo no repetirlo)

M0258 · error · productora · GATE FAIL por R10 después de filmar: título de 71 caracteres
   qué: Producir S073 (P070)
   falló: GATE FAIL por R10 después de filmar: título de 71 caracteres
   causa: guion_check no miraba el largo del título
   solución: Título acortado y pedido reenviado; guion_check.py ahora falla con más de 70
   la próxima: Todo lo que el GATE puede rechazar por texto se controla antes de subir el pedido
   fuente: ciclo Producción 02/01/2027 · registrada 2027-01-02T08:23

M0253 · error · productora · faster-whisper: open() got an unexpected keyword argument metadata_errors
   qué: Voz de P068 en Actions
   falló: faster-whisper: open() got an unexpected keyword argument metadata_errors
   causa: PyAV 19.2.0 salió ese día y no es compatible; las dependencias no tenían versión fija
   solución: av==18.1.1 en requirements.txt y workflows
   la próxima: Al fijar una versión, comprobar que acepte el Python del runner (3.11): la 19.1.0 pide 3.12 y costó 2 corridas más
   fuente: ciclo Producción 01/01/2027 · registrada 2027-01-01T09:36

M0249 · correccion · estadisticas · Adjunto del informe: tope 10 MB desde la sesión
   La ruta de .adjuntos/ no se acepta por referencia y el tope desde la sesión es 10 MB. Mandar la copia liviana (S069_liviano, 3 MB) copiada a la carpeta de trabajo de la sesión y dar el enlace del original. No pasar el mismo ID dos veces a adjunto_informe.py.
   fuente: informe 31/12 20:00 · registrada 2026-12-31T20:01

M0247 · error · productora · Las 2 subidas fueron aceptadas y después YouTube borró el video; la primera qued
   qué: Subir S055 a YouTube por Composio
   falló: Las 2 subidas fueron aceptadas y después YouTube borró el video; la primera quedó en uploadStatus failed
   causa: Desconocida: el archivo coincide con el sha del PASS y se decodifica entero; S057 y S033, subidas igual, quedaron procesadas
   solución: S057 tomó el horario del 02/01; S055 queda sin lugar en YouTube
   la próxima: Después de cada subida esperar cerca de 1 minuto y confirmar processed antes de darla por hecha
   fuente: ciclo Producción 31/12 · registrada 2026-12-31T08:22

M0244 · correccion · estadisticas · Fuente del snapshot con rótulo fijo Windsor
   snapshot.py escribe 'Windsor get_data' como fuente fija aunque los datos vengan de Composio/Buffer. Corregido a mano en data/stats/2026-12-30.json. Al armar snapshots sin Windsor, revisar el campo fuente.
   fuente: ciclo informe 30/12 20:00 ART · registrada 2026-12-30T20:02

M0243 · error · estadisticas · Adjunto de S067 no enviado a Gmail
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: ciclo informe 30/12 20:00 ART · registrada 2026-12-30T20:02

M0241 · correccion · productora · Un año no va en escena numero
   La escena numero escribe 1973 como 1.973 (separador de miles). Los años van en escena texto.
   fuente: ciclo Producción 30/12 · registrada 2026-12-30T08:48

M0240 · error · productora · El mismo trabajo tomó también el largo y los resultados de los Shorts tardaron m
   qué: Subir el pedido del largo (P064) mientras producía los Shorts (P063)
   falló: El mismo trabajo tomó también el largo y los resultados de los Shorts tardaron más de una hora en llegar a main
   causa: produce.py hace git pull al empezar a producir y recorre todos los pedidos pendientes; los resultados se guardan recién al final
   solución: Los MP4 ya estaban en el release (solo se crean con GATE PASS) y se revisaron ahí
   la próxima: Subir el pedido del largo cuando los Shorts ya estén listos y programados, o al menos después de que arranque el paso Producir pedidos
   fuente: ciclo Producción 30/12 · registrada 2026-12-30T08:48

M0239 · error · productora · La segunda corrida (S068) quedó cancelada
   qué: Disparar voz_conector.yml tres veces seguidas
   falló: La segunda corrida (S068) quedó cancelada
   causa: El grupo de concurrencia guarda una sola corrida en espera: la tercera desplaza a la segunda
   solución: Se volvió a disparar S068 al terminar las otras
   la próxima: Disparar de a dos como mucho, o juntar varias piezas en el campo frases de un solo disparo
   fuente: ciclo Producción 30/12 · registrada 2026-12-30T08:48

M0235 · correccion · estadisticas · Stats sin Windsor
   Windsor pausó las lecturas (plan gratis, 4 cuentas). Estadísticas por Composio (YouTube, datos de la mañana) y Buffer (TikTok/IG) con pipeline/filas_sin_windsor.py. El script toma un solo bloque de edges: combinar TikTok e IG en uno antes de correrlo.
   fuente: ciclo informe 29/12 19:30 ART · registrada 2026-12-29T19:27

M0231 · error · productora · Windsor pausó las lecturas
   qué: Pedir a Windsor las filas de YouTube de la mañana
   falló: Lecturas pausadas: 4 cuentas conectadas y el plan gratis incluye 1
   causa: Cambio de límite del plan gratis de Windsor
   solución: YouTube por la API y Analytics con Composio; Instagram y TikTok por métricas de Buffer; pipeline/filas_sin_windsor.py
   la próxima: No desconectar cuentas ni pagar; las acciones de Windsor siguen andando
   fuente: ciclo Producción 29/12 · registrada 2026-12-29T08:24

M0230 · error · productora · Buffer dejó de publicar en YouTube con el plan gratis
   qué: Publicar L009 en YouTube por Buffer el 28/12 21:50
   falló: Rechazado por límite diario, aunque habían pasado 24 h 10 min; el 29/12 respondió que la publicación automática en YouTube no está disponible en el plan gratis por ahora
   causa: Cambio del plan gratis de Buffer; no lo confirmó ninguna página abierta
   solución: Subida privada por Composio con publishAt (pipeline/composio_youtube.py) y posts de Buffer a borrador
   la próxima: No reprogramar YouTube en Buffer; tener siempre 1 pieza subida por adelantado por Composio
   fuente: ciclo Producción 29/12 · registrada 2026-12-29T08:24

M0228 · error · productora · Se canceló la corrida, el workflow marcó reintentar y se relanzó solo; un pull c
   qué: Corregir la portada de S063 con el pedido P060 ya en marcha
   falló: Se canceló la corrida, el workflow marcó reintentar y se relanzó solo; un pull con autostash dejó marcas de conflicto en P060.json y se subieron
   causa: cancelar produce.yml dispara rescatar, que escribe el pedido y relanza; se hizo commit sin mirar el resultado del pull
   solución: Cancelar las dos corridas, dejar P060 en cancelado y subir P061 limpio
   la próxima: Mirar las portadas ANTES de subir el pedido. Si hay que cancelar, esperar a que termine, traer main, dejar ese pedido en cancelado y crear uno nuevo. Tras un pull con autostash, buscar marcas de conflicto antes del commit
   fuente: ciclo Producción 28/12 · registrada 2026-12-28T08:16

M0224 · error · productora · Un comentario // agregado en medio de una línea larga anuló el resto de la línea
   qué: Corregir los párpados del reloj (bloques3d.js) y subir el pedido P059
   falló: Un comentario // agregado en medio de una línea larga anuló el resto de la línea; se subió el pedido antes de mirar los cuadros
   causa: El motor tiene varias instrucciones por línea y el still se miró después del push
   solución: Comentario /* */, corrida cancelada antes de filmar y pedido vuelto a subir
   la próxima: En archivos de líneas largas usar /* */, y mirar los cuadros ANTES del push que dispara la producción
   fuente: ciclo Producción 27/12 · registrada 2026-12-27T08:26

M0214 · error · voces · La voz metió un balbuceo después de 'fue'; el pedido salió listo igual
   qué: Toma s06 de S057 con el conector
   falló: La voz metió un balbuceo después de 'fue'; el pedido salió listo igual
   causa: Alucinación de eleven_multilingual_v2; tts.py acepta la toma del conector aunque Whisper dude
   solución: Frase con otro texto, una sola toma nueva (31 créditos)
   la próxima: Leer 'oido' de verificacion_voz en cada frase antes de programar; si aparecen palabras que no están en el guion, reescribir la frase y generar una toma
   fuente: ciclo Producción 26/12 · registrada 2026-12-26T08:32

M0213 · error · edicion · La tarjeta blanca tapaba los subtítulos; GATE PASS no lo detecta
   qué: Escena barras de Remotion en 9:16 (S057)
   falló: La tarjeta blanca tapaba los subtítulos; GATE PASS no lo detecta
   causa: Tarjeta centrada de 1.300 px de alto que llega a la línea de subtítulos
   solución: Barras vertical más baja y corrida hacia arriba en Scenes.jsx
   la próxima: En los cuadros previos mirar barras y tarjetas altas con subtítulo de 2 palabras o más
   fuente: ciclo Producción 26/12 · registrada 2026-12-26T08:32

M0210 · correccion · edicion · 'cara' ya no pone el sticker de precio
   ilustraciones.py ponía una etiqueta de precio cuando la voz decía 'cara' en el sentido de rostro (pasó en S056). Se sacó 'cara' del diccionario; para precio quedan caro, cuesta, vale.
   fuente: ciclo Producción 26/12 · registrada 2026-12-26T08:11

M0209 · error · miniaturas · La cinta cortaba el texto a los lados y el acento blanco no se leía sobre amaril
   qué: Portada 9:16 con composición centro (S057)
   falló: La cinta cortaba el texto a los lados y el acento blanco no se leía sobre amarillo; miniatura_check no lo detecta
   causa: La cinta mide más que el cuadro y el texto no tenía ancho máximo
   solución: Ancho máximo 0,84 W y acento rojo en Miniatura.jsx
   la próxima: Mirar la portada con stills.mjs antes de subir el pedido
   fuente: ciclo Producción 26/12 · registrada 2026-12-26T08:11

M0206 · correccion · diseno · Brazos del personaje mal formados: corregidos
   Arreglados en motor2d/web/personaje.js: hombros a los costados, codo leve, brazos más gruesos. Rige para toda producción nueva.
   fuente: correo 26/12 00:19 ART · registrada 2026-12-26T08:03

M0205 · correccion · estadisticas · Largos de YouTube fuera de la consulta diaria
   dos largos (02 y 04/12) no vinieron en la consulta por video del 25/12; la consulta de hoy trae 6 largos. no reusar cifras de informes anteriores; decirlo como sin datos.
   fuente: ciclo informe 25/12 19:30 ART · registrada 2026-12-25T19:29

M0204 · error · estadisticas · Informe del 24/12 no enviado: ACCESS_DENIED de la tarea
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: diario de gerencia 24/12 21:xx ART · registrada 2026-12-25T19:29

M0203 · error · estadisticas · Snapshot rechazado por campos incompletos en la primera consulta
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: ciclo informe 25/12 19:30 ART · registrada 2026-12-25T19:29

M0202 · error · productora · P047 quedó en fallo sin probar el arreglo
   qué: Corregir un pedido en reintentar mientras otra producción está en cola
   falló: P047 quedó en fallo sin probar el arreglo
   causa: La ejecución en cola volvió a correr P047 con el storyboard viejo y su resultado pisó el estado pendiente
   solución: Pedido nuevo con la versión corregida (P051) y la pieza que nunca corrió aparte (P050)
   la próxima: Un pedido por pieza; si hay otra ejecución en cola, corregir con un pedido nuevo y no reabrir el viejo
   fuente: ciclo Producción 25/12 · registrada 2026-12-25T11:12

M0199 · error · productora · P047 se subió antes de que llegaran los mp3 y dos voz_conector fallaron en el pu
   qué: Subir un pedido con voces del conector
   falló: P047 se subió antes de que llegaran los mp3 y dos voz_conector fallaron en el push
   causa: Otro ciclo hizo push a la vez y no se comprobó que los mp3 estuvieran en main
   solución: voz_conector.yml reintenta el push 5 veces; tts.py frena si falta una toma del manifiesto
   la próxima: Antes de subir el pedido, git pull y contar los mp3 de voz_el
   fuente: ciclo Producción 25/12 · registrada 2026-12-25T08:40

M0198 · error · voces · Los Shorts salían acelerados y con finales cortados
   qué: Conservar el ritmo de las voces de ElevenLabs
   falló: Los Shorts salían acelerados y con finales cortados
   causa: voice.json tempo 1,12 (9:16) y 1,06 (16:9) aplicaba atempo a todas las voces; además cola de 0,09 s
   solución: tempo 1,0, speed 1,0 y corte por energía en tts.py (limites_sonido)
   la próxima: No tocar tempo; con la voz a su ritmo, frases de Short de hasta 75 caracteres
   fuente: ciclo Producción 25/12 · registrada 2026-12-25T08:40

M0197 · error · jarvis · Gmail MCP limita adjuntos a 12 MB; la URL de Composio apunta a r2.cloudflarestor
   qué: Bajar el video de referencia (15,7 MB) del correo de Felipe
   falló: Gmail MCP limita adjuntos a 12 MB; la URL de Composio apunta a r2.cloudflarestorage.com bloqueado por la red de la sesión
   causa: Límite de tamaño + lista de dominios permitidos de la nube
   solución: Pedir que el archivo llegue al repo o a un host permitido; no se esquiva el bloqueo
   la próxima: Los videos grandes de Felipe no se pueden analizar desde el ciclo de correo; avisarle al responder
   fuente: correo 25/12 02:09 UTC · registrada 2026-12-25T08:06

M0183 · correccion · estadisticas · Windsor YouTube: 22 y 23/12 llegan con retraso; seguidores diarios de IG y TikTok no entregados
   Mostrar 'sin datos' para esos días; TikTok: el total de seguidores de la cuenta (3) manda sobre los atribuidos a videos (2)
   fuente: ciclo informe 23/12 19:30 ART · registrada 2026-12-23T19:30

M0182 · error · estadisticas · No corrió: el snapshot no trae por publicación los IDs de TikTok/YouTube ni el s
   qué: aprendizaje.py en el ciclo de las 19:30
   falló: No corrió: el snapshot no trae por publicación los IDs de TikTok/YouTube ni el salto a 3 s de Instagram
   causa: El snapshot se arma por plataforma, no por publicación
   solución: Pendiente. Guardar video_id por publicación y salto a 3 s en data/stats
   la próxima: Antes de cerrar el ciclo, verificar que el snapshot tiene los campos que cruza aprendizaje.py
   fuente: ciclo informe 23/12 19:30 ART · registrada 2026-12-23T19:30

M0181 · error · estadisticas · S040 y S041 siguen en borrador con horario pasado; leyendas 'Video completo en Y
   qué: Ciclo de informe 23/12: borradores vencidos y leyendas R15
   falló: S040 y S041 siguen en borrador con horario pasado; leyendas 'Video completo en YouTube' en delfines (08/12) y tiburón (11/12) sin largo del tema
   causa: No confirmada para los borradores (sin evento en data/events); R15 no se revisó en leyendas ya publicadas
   solución: Quedó abierto en el informe para Producción (08:00). Ninguna corrección desde el ciclo de informe
   la próxima: Revisar en cada informe borradores vencidos y leyendas contra la regla R15
   fuente: ciclo informe 23/12 19:30 ART · registrada 2026-12-23T19:30

M0176 · error · voces · 403 al bajar los mp3
   qué: Bajar las voces del conector con voz_conector.yml
   falló: 403 al bajar los mp3
   causa: Se usó generation_links[].download_url: su firma incluye response-content-disposition, que el workflow no pone en la URL
   solución: Usar media[].url de creative_get_flow_run_status (firma sin parámetros extra)
   la próxima: Para voz_conector.yml tomar siempre media[].url. Y no disparar dos veces seguidas: el grupo de concurrencia cancela la corrida que espera; si hay dos Expires distintos, disparar la segunda cuando termina la primera.
   fuente: ciclo Producción 23/12 · registrada 2026-12-23T08:08

M0175 · error · estadisticas · Se envió a las 19:28 ART, sin esperar hasta las 20:00 como pide la tarea (espera
   qué: Informe diario 22/12: correo enviado antes de las 20:00 ART
   falló: Se envió a las 19:28 ART, sin esperar hasta las 20:00 como pide la tarea (esperar si termino antes de las 19:58)
   causa: Se redactó el informe antes de la hora y no se revisó el horario antes de enviar
   solución: Informar a Felipe en la respuesta; no reenviar para no duplicar
   la próxima: Antes de enviar el informe, comprobar la hora ART; si es antes de las 19:58, esperar hasta las 20:00
   fuente: tarea programada informe 22/12 · registrada 2026-12-22T19:28

M0171 · error · productora · El texto de la banda salía cortado a los lados; miniatura_check no lo detecta
   qué: Portada 'diagonal' en 9:16 (S051, P038)
   falló: El texto de la banda salía cortado a los lados; miniatura_check no lo detecta
   causa: La letra se calcula para 3 líneas pero la banda mide 1,4 veces el ancho y el texto no se partía
   solución: Ancho del texto limitado a 0,88 W en vertical (Miniatura.jsx)
   la próxima: Sacar la portada con render.mjs --still antes de subir el pedido, sobre todo con composiciones nuevas en vertical
   fuente: ciclo Producción 22/12 · registrada 2026-12-22T09:05

M0169 · error · productora · El ícono del gancho tapaba el título y varias escenas quedaban vacías; GATE PASS
   qué: S050 (P037) con Remotion
   falló: El ícono del gancho tapaba el título y varias escenas quedaban vacías; GATE PASS no lo detecta
   causa: Un título de 3 palabras en 9:16 ocupa el lugar del ícono suelto; escena texto con personaje: false y un solo sticker
   solución: Usar objeto en la mano en vez de iconos en el gancho y sumar personaje y stickers; nueva versión en P038
   la próxima: Antes de subir un pedido, sacar cuadros con --still (Remotion) o --stills (motor2d) y mirarlos
   fuente: ciclo Producción 22/12 · registrada 2026-12-22T08:18

M0166 · correccion · publicacion · El límite de YouTube es del plan gratis de Buffer: 1 por día
   Buffer gratis permite 1 publicación de YouTube por canal cada 24 h (el error lo dice y la ayuda lo confirma). No es un límite de YouTube ni falta verificar el teléfono. Windsor gratis suma 1 subida por día. Combinación: Buffer 19:30 + Windsor 12:30 (C002). Corrige M0101, M0108 y M0109.
   fuente: Buffer API y ayuda de Buffer, 22/12 · registrada 2026-12-22T02:16

M0162 · correccion · estadisticas · Windsor limita a 30 días de historia
   Windsor (cuenta de prueba) solo entrega 30 días de historia: consultas desde el 20/11 fallaron. Pedir ventanas dentro de 30 días y guardar el histórico en data/stats.
   fuente: ciclo informe 21/12 · registrada 2026-12-21T20:00

M0159 · error · automatizaciones · spawn ffmpeg ENOENT
   qué: Workflow motor2d_prueba (run 50786524869)
   falló: spawn ffmpeg ENOENT
   causa: ubuntu-latest no trae ffmpeg
   solución: apt-get install ffmpeg en el workflow
   la próxima: Todo workflow nuevo que filma o mezcla audio instala ffmpeg como produce.yml
   fuente: ciclo Producción 21/12 · registrada 2026-12-21T08:08

M0148 · error · miniaturas · variedad_esquema imposible de cumplir tras 3 clásicas
   qué: miniatura_check.py meta media/S048/meta.json (composición reaccion)
   falló: FAIL variedad_esquema '3 de 4' aunque S048 no era clásica
   causa: S045–S047 (anteriores a la orden del 19/12) ya eran clásicas: cualquier composición fallaba y R13 del GATE habría frenado la pieza
   solución: miniatura_check.py solo falla variedad_esquema si la pieza nueva también es clásica (la regla de Felipe sigue: máx. 2 de 4 cuando se elige)
   la próxima: Una regla de ventana tiene que poder cumplirse eligiendo bien la pieza nueva; si no, es un error del control, no de la pieza
   fuente: ciclo Producción 20/12 · registrada 2026-12-20T08:12

M0147 · error · jarvis · Marcas de conflicto de git en memoria/registro.jsonl
   qué: memoria.py contexto al empezar el ciclo
   falló: JSONDecodeError: el registro tenía líneas <<<<<<< ======= >>>>>>> y dos M0142
   causa: El commit del informe 19/12 (3ea8707) se rebaseó con conflicto y se subió con las marcas
   solución: Se quitaron las marcas, se conservaron ambas entradas y la del informe pasó a M0146
   la próxima: Antes de commitear registro.jsonl, correr memoria.py contexto (o grep '^<<<<<<<'); en conflictos de .jsonl quedarse con las dos líneas y renumerar la nueva
   fuente: ciclo Producción 20/12 · registrada 2026-12-20T08:12

M0146 · error · estadisticas · El análisis salió vacío pese a tener datos de YouTube
   qué: aprendizaje.py cruzó 0 de 24 Shorts en el informe del 19/12
   falló: El análisis salió vacío pese a tener datos de YouTube
   causa: El snapshot tenía los videos en youtube.videos y no en youtube.por_video, que es la clave que lee el script
   solución: Se agregó youtube.por_video (video_id, tipo, vistas, pct_visto_medio) al snapshot y se reejecutó
   la próxima: Todo snapshot de data/stats debe traer youtube.por_video, tiktok_organic.publicaciones con video_id y publicado, e instagram.publicaciones con publicado_art y saltado_3s_pct (ver pipeline/aprendizaje.py)
   fuente: ciclo estadísticas 19/12 · registrada 2026-12-19T19:30

M0144 · error · miniaturas · Largos L003–L006 sin miniatura propia en YouTube
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: correo 19/12 19:25 · registrada 2026-12-19T19:39

M0140 · error · produccion · Stickers automáticos fuera de contexto
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: ciclo Producción 19/12 · registrada 2026-12-19T08:42

M0132 · correccion · youtube · L007 con error de límite diario en Buffer
   Buffer muestra L007 (21/12 20:00) como scheduled con el error de límite diario todavía en el post. Revisar antes de la producción del 19/12.
   fuente: Buffer get_post 18/12 19:40 ART · registrada 2026-12-18T19:29

M0131 · error · estadisticas · L001 y L002 fuera de Windsor
   qué: Windsor no devuelve L001 ni L002 en la consulta por video
   falló: Consulta youtube por video 02/12-17/12: solo 4 largos (L003 a L006); L001 y L002 ausentes
   causa: No verificada (conector o ventana). El informe del 17/12 les asignaba cifras que no se pueden confirmar
   solución: Se anota en el informe como sin datos; se reconsulta en el próximo ciclo
   la próxima: No reusar cifras de un informe anterior si la consulta de hoy no las trae
   fuente: ciclo estadísticas 18/12 19:30 · registrada 2026-12-18T19:29

M0130 · error · estadisticas · Snapshot sin claves de aprendizaje
   qué: Snapshot de estadísticas sin cruce con las técnicas
   falló: aprendizaje.py cruzó 0 publicaciones con el snapshot del 18/12 (primera versión)
   causa: El script lee claves youtube.por_video (tipo 'short') y tiktok_organic.publicaciones (video_id); el snapshot tenía otras claves
   solución: Se agregaron esas claves al snapshot con los mismos datos; Instagram queda fuera del cruce por no tener hora de publicación
   la próxima: Antes de correr aprendizaje.py, revisar que el snapshot tenga por_video y publicaciones con video_id
   fuente: ciclo estadísticas 18/12 19:30 · registrada 2026-12-18T19:29

M0127 · error · produccion · Texto de gancho largo se corta en 9:16
   qué: Gancho de S045 'Pierna *desconectada*'
   falló: En la hoja de control salía 'PIERNA DESCONECTAD' (cortado en el borde derecho) aunque pasó GATE PASS
   causa: Palabra de 12 letras en el tamaño gigante del gancho no entra en el ancho 9:16
   solución: Texto cambiado a 'Pierna *apagada*' y re-render P033 con la misma voz (0 créditos)
   la próxima: En ganchos 9:16 evitar palabras de más de ~10 letras en el texto gigante; mirar siempre la hoja de control aunque haya GATE PASS
   fuente: ciclo Producción 18/12 · registrada 2026-12-18T08:30

M0123 · correccion · estadisticas · Envío de correo por Gmail: HTML inline
   
   fuente: ciclo informe 17/12 · registrada 2026-12-17T20:00

M0122 · error · produccion · Ritmo: escena s08 de 8,6 s (máx. 6 s en Shorts)
   qué: Producir S042 (P031)
   falló: Ritmo: escena s08 de 8,6 s (máx. 6 s en Shorts)
   causa: Frase de 24 palabras en una sola escena
   solución: Dividir en 2 escenas y generar 2 tomas nuevas con el conector
   la próxima: Antes de bajar las tomas, medir con ffprobe: toda toma de Short > 6,5 s se divide ANTES de subir el pedido (las de 6,1-6,6 s pasaron). Frases de Shorts ≤ 18 palabras.
   fuente: ciclo Producción 17/12 · registrada 2026-12-17T08:15

M0120 · correccion · productora · Récord de calor de Buenos Aires: 43,3 °C (1957)
   El banco (I051) decía 40,5 °C del 18/12/1995 como récord: falso. Récord = 43,3 °C el 29/01/1957 (Meteored con datos del SMN; Billiken 2025). 40,5 °C es un 2.º puesto compartido. Las fuentes no coinciden en el ranking 2.º/3.º (2022: 41,2 °C).
   fuente: ciclo Producción 17/12 · registrada 2026-12-17T08:07

M0112 · error · estadisticas · Exit 143: el comando superó el timeout de 2 min
   qué: sleep 120 en Bash para esperar Windsor
   falló: Exit 143: el comando superó el timeout de 2 min
   causa: Espera mayor al timeout por defecto de Bash
   solución: Usar esperas de 100 s o menos, o timeout explícito
   la próxima: Con Bash, esperas ≤ 100 s; las tareas de Windsor igual llegan por notificación
   fuente: ciclo estadísticas 16/12 19:27 ART · registrada 2026-12-16T19:31

M0110 · error · estadisticas · Buffer lo tiene en estado error: límite diario de YouTube; no se publicó
   qué: Informe 16/12: L007 (largo 18:00) figuraba 'programado' en state.json y no se verificó en Buffer
   falló: Buffer lo tiene en estado error: límite diario de YouTube; no se publicó
   causa: El estado se tomó del registro local sin consultar Buffer; el cupo diario de YouTube ya estaba usado (S028 12:30 rechazado)
   solución: Verificado con Buffer get_post; registro corregido a error; alerta a Felipe; evento crítico
   la próxima: Antes de reportar un post como programado o publicado, consultar Buffer (get_post) y no fiarse del estado local
   fuente: ciclo estadísticas 16/12 19:30 ART · registrada 2026-12-16T19:31

M0108 · error · publicacion · daily posting limit con 1 sola subida (S027 15/12 19:30) en las 24 h previas
   qué: S028 YouTube 16/12 12:30 por Buffer
   falló: daily posting limit con 1 sola subida (S027 15/12 19:30) en las 24 h previas
   causa: Límite de YouTube más estricto de lo previsto: 3 días seguidos falla el Short de la mañana (~17-19 h después de la subida anterior); los de 19:30 y los largos 18:00 (≥22 h después) salen
   solución: Reprogramado una vez al 24/12 19:30; todos los Shorts de YouTube movidos a 19:30, 1 subida por día; sin Windsor extra en días de largo
   la próxima: Espaciar subidas de YouTube ≥22 h; un solo video de YouTube por día, a la noche
   fuente: ciclo Vigilancia 16/12 tarde · registrada 2026-12-16T15:17

M0107 · error · produccion · R04: silencio largo por escena con mínimo alto y voz corta
   qué: Producir S041 (P029)
   falló: GATE FAIL R04: silencio de 2,7 s
   causa: Escena 'comparacion' (mínimo 4,5 s, MIN_DUR de assemble.py) con una frase de 1,8 s
   solución: Cambiar la escena a 'texto' (mínimo 2,5 s) sin regenerar la voz
   la próxima: En Shorts, escenas barras/linea/comparacion (4,5 s) o lista/iconos (4 s) necesitan narración de ≥ 3,5 s; si la frase es corta, usar texto/personaje/numero
   fuente: ciclo Producción 16/12 · registrada 2026-12-16T08:18

M0103 · error · estadisticas · Asunto mal tipeado en el correo diario
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: ciclo informe 15/12 · registrada 2026-12-15T19:57

M0102 · correccion · estadisticas · Asunto exacto del informe diario
   El asunto es '¿Y SI...? | INFORME DIARIO DE LA PRODUCTORA'. El 15/12 se envió como 'INFORME DIARIA' (error de tipeo): copiar el asunto literal de CLAUDE.md antes de enviar.
   fuente: ciclo informe 15/12 · registrada 2026-12-15T19:57

M0101 · error · publicacion · YouTube rechaza Shorts con 1 subida en 24 h
   qué: S026 YouTube 15/12 13:00 por Buffer
   falló: daily posting limit con solo L006 (18:05 del 14/12) en las 24 h previas
   causa: Desconocida: el límite real del canal es más bajo que 'máx. 2 en 24 h' (hipótesis: canal sin verificación por teléfono)
   solución: Reprogramado una vez al 22/12 12:30; alerta a Felipe
   la próxima: No programar más de 1 Short de YouTube por día además de los largos hasta tener datos; contar también los largos. La subida de Windsor de S025 (14/12) quedó sin hacer: el ciclo de las 19:30 debe ejecutarla o anotarla
   fuente: ciclo Vigilancia 15/12 tarde · registrada 2026-12-15T15:17

M0099 · error · produccion · R04: pico -0,9 dBFS en S038 tras capa SFX
   qué: Producir S038 (P028)
   falló: GATE FAIL R04: pico -0,9 dBFS (máx -1,0)
   causa: El limitador de capa_sfx.py a -1,9 dBFS se aplica antes del AAC y la codificación sube los picos
   solución: Limitador bajado a -3 dBFS (0.71) en capa_sfx.py; rules.json sin tocar
   la próxima: Dejar ≥ 2 dB de margen entre el limitador y el tope de R04 cuando después se codifica en AAC
   fuente: ciclo Producción 15/12 · registrada 2026-12-15T09:03

M0092 · error · estadisticas · Herramienta add_repo no visible en la tarea de estadísticas
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: tarea programada 14/12 19:23 ART · registrada 2026-12-14T20:00

M0091 · error · youtube · daily posting limit
   qué: Short S024 a YouTube por Buffer 14/12 12:30
   falló: daily posting limit
   causa: Límite de subidas de YouTube en ventana de 24 h (2 previas: S022 y S023)
   solución: Reprogramado una vez al 20/12 12:30 ART (hueco libre antes del solsticio); IG y TikTok salieron bien
   la próxima: En el calendario de YouTube no encadenar 3 subidas en 24 h; el día después de un largo con corto por Windsor, el Short de la mañana corre riesgo
   fuente: ciclo Vigilancia 14/12 tarde · registrada 2026-12-14T15:17

M0087 · error · voces · ELEVENLABS_API_KEY vacía en Actions (P026)
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: ciclo Producción 14/12 · registrada 2026-12-14T09:14

M0083 · error · estadisticas · La herramienta mcp__claude-code-remote__add_repo no aparece en la sesión; git pu
   qué: add_repo no disponible en la sesión del informe de estadísticas (13/12)
   falló: La herramienta mcp__claude-code-remote__add_repo no aparece en la sesión; git pull --ff-only falló porque el repo está con HEAD separado
   causa: La sesión no expone add_repo y la copia local del repo quedó en HEAD separado
   solución: Trabajar sobre la copia local /home/claude/ysi-. (último commit 7c4a17d) y avisar en el informe
   la próxima: Antes de confiar en la copia local, comprobar la rama; si hay HEAD separado, no hacer pull sin revisar
   fuente: ciclo estadísticas 13/12 19:20 ART · registrada 2026-12-13T19:31

M0074 · error · jarvis · mcp Gmail reply y label_thread: 'missing a permission' por 2.º ciclo seguido
   qué: Enviar respuesta pendiente del hilo IMPORTANTE (ATOM, estilo/voces)
   falló: mcp Gmail reply y label_thread: 'missing a permission' por 2.º ciclo seguido
   causa: El conector de Gmail de claude.ai perdió el permiso de envío/etiquetas; Composio no tiene Gmail conectado
   solución: Aviso a Felipe por notificación para que reconecte Gmail; el texto sigue en data/correo/pendiente_2026-12-13_atom.md
   la próxima: Si Gmail rechaza enviar, no rehacer el trabajo: enviar el pendiente guardado apenas vuelva el permiso y avisar por notificación
   fuente: ciclo correo 13/12 15:43 · registrada 2026-12-13T15:43

M0062 · error · edicion · El texto del gancho quedaba cortado a la izquierda a los ~3 s (L008)
   qué: Gancho de largos 16:9
   falló: El texto del gancho quedaba cortado a la izquierda a los ~3 s (L008)
   causa: Gancho en Scenes.jsx tenía zoom propio 1,14 + golpes de 0,06 con origen central y texto alineado a la izquierda
   solución: Con acentos (edición dinámica) el gancho solo empuja a 1,03; la cámara de Video.jsx hace impacto y golpes con paralaje
   la próxima: Probar fotogramas 16:9 a los 2-4 s del gancho cuando se toque la cámara
   fuente: ciclo Correo 13/12 · registrada 2026-12-12T21:12

M0055 · correccion · youtube · R15: leyendas de cortos de datos con 'video completo en YouTube' sin largo del mismo tema
   Instagram y TikTok tienen cortos de datos (delfines 08-09/12, tiburón 11-12/12) con 'Video completo en YouTube' sin largo publicado del mismo tema. Se detectó en la revisión de estadísticas del 12/12. Corrección: revisar la leyenda antes de programar cada corto (R15).
   fuente: estadísticas 12/12 19:20 ART · registrada 2026-12-12T19:27

M0053 · error · estadisticas · La herramienta mcp__claude-code-remote__add_repo no existe en esta sesión (ToolS
   qué: Agregar el repo felipin612/Ysi-. con add_repo en el ciclo de estadísticas 12/12
   falló: La herramienta mcp__claude-code-remote__add_repo no existe en esta sesión (ToolSearch no la encuentra)
   causa: La sesión de tarea programada no expone esa herramienta
   solución: El repo ya estaba clonado en /home/claude/ysi-. (HEAD desacoplado, último commit a03a53a); se trabajó sobre esa copia
   la próxima: Antes de pedir add_repo, verificar si el repo ya está en el disco y en qué estado está
   fuente: ciclo estadísticas 12/12 19:20 ART · registrada 2026-12-12T19:27

M0047 · error · produccion · gancho 5,06 s y 15 palabras (máx. 5,5 s y 14)
   qué: Pedido P023 (L008, largo 18/12) con GATE FAIL R06
   falló: gancho 5,06 s y 15 palabras (máx. 5,5 s y 14)
   causa: El gancho del guion supera el límite; el reintento automático no cambia el texto
   solución: Pendiente: el Guionista acorta el gancho y se resube P023 en el ciclo 12/12 08:00 (no se editó en el ciclo de informe porque cambia la voz ya generada)
   la próxima: Antes de subir un pedido de largo, validar R06 del gancho (≤5,5 s y ≤14 palabras)
   fuente: data/events 11/12 16:50 ART · registrada 2026-12-11T19:26

M0045 · error · youtube · Límite de YouTube: ventana móvil de 24 h cuenta subidas de Windsor
   qué: Short S018 en YouTube 11/12 12:30
   falló: Buffer: daily posting limit, aunque era el primer post del día
   causa: 3+ subidas en las 24 h previas: S016 15:32, S015 Windsor 19:00, S017 22:31 del 10/12 y la subida privada de S019 por Windsor 07:53 del 11/12
   solución: Post a borrador; S018 por Windsor el 12/12; S022 a 13:00; regla en CLAUDE.md
   la próxima: Contar subidas de YouTube (incluida la hora de SUBIDA por Windsor) en las 24 h previas a cada horario: máx. 2 previas. Subida Windsor de días de largo después de 19:45 ART; Short del día siguiente a un largo a las 13:00. Buffer además limita a 2 posts de YouTube programados por día
   fuente: ciclo Vigilancia 11/12 tarde · registrada 2026-12-11T15:19

M0044 · error · automatizaciones · Guardado de produce.yml trabado por cambios sin preparar
   qué: Paso 'Guardar resultados' de produce.yml (run 48770410769)
   falló: git pull --rebase falló 5 veces: 'You have unstaged changes'; resultados solo en el release resultados-<run> y la continuación de L008 no se disparó
   causa: build_index.py modifica archivos fuera del git add (docs/, memoria/) antes del commit
   solución: git checkout -- . tras el commit preparado y pull --rebase --autostash; resultados restaurados desde el release
   la próxima: Si una run de Producción falla en 'Guardar resultados', bajar el tgz del release resultados-<run> (gh api releases/assets con Accept octet-stream) y restaurar jobs/data antes de reintentar
   fuente: ciclo Vigilancia 11/12 tarde · registrada 2026-12-11T15:19

M0039 · error · miniaturas · Miniaturas con plantilla única y texto copiado del título
   qué: Portadas/miniaturas hasta S023/L007
   falló: Todas iguales (Miniatura = Gancho), 22 de 30 con pose sorpresa, S020 copiaba el título
   causa: No había reglas ni control automático de miniatura
   solución: Miniatura.jsx con 6 composiciones y 10 paletas + miniatura_check.py + R13 automático
   la próxima: Escribir miniatura.idea tras leer el guion y pasar 'miniatura_check.py meta' antes de subir el pedido
   fuente: correo 10/12 18:00 · registrada 2026-12-10T18:54

M0038 · error · edicion · El whoosh de transición sonaba mal
   qué: Transiciones de escena
   falló: A Felipe no le gustó el whoosh
   causa: Efecto de sonido entre escenas
   solución: Apagado por defecto en Video.jsx; v3 sin whoosh para piezas viejas
   la próxima: No sumar efectos de sonido nuevos sin muestra previa
   fuente: correo 06/12 13:36 · registrada 2026-12-10T18:54

M0037 · error · publicacion · Buffer rechazó el 3.er post de YouTube del día (S015)
   qué: Programar S015 en un día con largo
   falló: daily posting limit de YouTube en Buffer
   causa: Buffer limita los posts diarios por canal de YouTube
   solución: El corto de las 19:30 en días de largo va por Windsor upload_video
   la próxima: Contar los posts de YouTube del día antes de programar
   fuente: CLAUDE.md 09/12 · registrada 2026-12-10T18:54

M0036 · error · automatizaciones · Video de más de 100 MB no se pudo subir (P008/L003)
   qué: Producir y publicar L003
   falló: El push a la rama publicar falló 2 veces
   causa: GitHub rechaza archivos > 100 MB (pesaba 153 MB)
   solución: ajustar_peso() recodifica a ≤ 95 MB en produce.py
   la próxima: Controlar el peso antes de subir; Windsor también exige ≤ 100 MB
   fuente: produce.py (P008) · registrada 2026-12-10T18:54

M0035 · error · voces · La limpieza integrada no se aplicaba (S014–S019)
   qué: Limpiar la voz dentro de produce.py
   falló: Salía el audio original sin limpiar y Felipe lo notó
   causa: El control rechazaba la limpieza: soplido −1,5 a −2,9 dB < 3 dB exigido
   solución: Variantes doble pasada + compuerta_residual que cumplen el control sin cambiarlo; v4 para piezas viejas
   la próxima: Revisar data/qc/<ID>_audio.json (aceptada: true) antes de programar; un aviso repetido es un error a arreglar, no a ignorar
   fuente: correo 09/12 19:50 · registrada 2026-12-10T18:54

M0034 · error · voces · Zumbido de 12 kHz en las voces argentinas
   qué: Limpiar el ruido de las voces Charon argentina (V005)
   falló: Pitido fuerte de 12 kHz que Felipe escuchó
   causa: El propio filtro: lowpass en la frecuencia de Nyquist
   solución: Corregido el filtro; muestras _sin_zumbido
   la próxima: Nunca un lowpass >= 0,45 × frecuencia de muestreo; controlar toda muestra a banda completa (ruido_ok en voice_test.py) antes de mandarla
   fuente: correo 05/12 14:32 · registrada 2026-12-10T18:54
