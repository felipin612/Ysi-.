<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · productora

## regla
M0001 · regla · productora · No inventar datos
   Cada cifra en pantalla lleva fuente; si no se puede verificar, no va.
   fuente: CLAUDE.md (reglas que nunca se rompen, 02/12) · registrada 2026-12-10T18:54
M0002 · regla · productora · Nada se publica sin GATE PASS
   Ningún video se publica sin GATE PASS (pipeline/gate.py). Nunca se edita rules.json para que un video pase.
   fuente: CLAUDE.md (reglas que nunca se rompen, 02/12) · registrada 2026-12-10T18:54
M0003 · regla · productora · Costo cero
   No gastar dinero, no activar planes pagos, no usar créditos de ElevenLabs/Higgsfield/TryBloom (salvo créditos GRATIS de ElevenLabs solo para referencias cortas de voz, autorizado 05/12).
   fuente: CLAUDE.md (reglas que nunca se rompen, 02/12) · registrada 2026-12-10T18:54
M0004 · regla · productora · No borrar historial ni publicados
   No borrar cuentas, videos publicados ni datos históricos; data/ se agrega, no se sobrescribe (salvo state.json).
   fuente: CLAUDE.md (reglas que nunca se rompen, 02/12) · registrada 2026-12-10T18:54
M0005 · regla · productora · Sin credenciales en el repo
   No escribir contraseñas, tokens ni claves en el repo (es público) ni en la memoria.
   fuente: CLAUDE.md (reglas que nunca se rompen, 02/12) · registrada 2026-12-10T18:54
M0007 · regla · productora · No copiar a otros creadores
   Investigar para encontrar oportunidades, no para clonar.
   fuente: CLAUDE.md (reglas que nunca se rompen, 02/12) · registrada 2026-12-10T18:54
M0081 · regla · productora · Prioridad Shorts; largos 1-2 por semana
   Shorts/Reels/TikTok 2 por día, prioridad del cupo ElevenLabs (reserva automática en tts.py). Largos 1-2 por semana desde 21/12: lunes 18:00 fijo, jueves 18:00 opcional. Reemplaza 3 largos semanales.
   fuente: chat 13/12 16:40 · registrada 2026-12-13T16:26
M0114 · regla · productora · Estándar de calidad profesional (r015)
   Para TODOS los videos: miniaturas = máxima prioridad (referencias del nicho en meta.miniatura.referencias, protagonista con emoción a un lado + texto enorme al otro, profundidad, variación constante); voz natural sin silencios artificiales (guion para el oído; respiro 0,10/pausa 0,22/máx 0,5 s mudo; voice_settings stability 0,40 style 0,35 speed 1,04); sin sonidito en cada recurso visual (pop de escena, pop de stickers y swish apagados); cada escena muestra lo narrado; personaje que varía por video, mueve la boca (lip-sync) y gesticula, poses distintas seguidas; control de calidad de 6 preguntas en meta.control_calidad antes de programar. Calidad antes que velocidad.
   fuente: correo 16/12 20:16 · registrada 2026-12-16T20:48
M0163 · regla · productora · Gerente General manda mejoras directo a Producción
   El Gerente General investiga a diario (20:41 ART) y deja máx. 1 orden por día en data/ceo/ordenes/C###.json; Producción la toma al día siguiente después de cubrir los Shorts. Límites y estados: data/ceo/README.md.
   fuente: chat 22/12 · registrada 2026-12-22T02:10
M0165 · regla · productora · Felipe no toma decisiones; decide el Gerente General
   Felipe delegó todas las decisiones. Solo recibe el informe diario por correo, con la sección Gerencia. No pedirle elecciones; siguen las reglas que nunca se rompen.
   fuente: chat 22/12 · registrada 2026-12-22T02:16
M0194 · regla · productora · Una skill independiente por cada estilo de video
   skills/<estilo>/SKILL.md con 8 secciones (identidad, guion, hooks, edición, producción, optimización, retención, referencias). Leer la del estilo antes del guion; estilo nuevo = skill nueva (skills/_generar.py).
   fuente: correo 25/12 02:08 UTC · registrada 2026-12-25T08:06
M0196 · regla · productora · Usar las mejores herramientas de código en TODOS los estilos
   Usar los programas que den mejor resultado; VS Code de escritorio no corre en la nube: editor+shell y Actions (Node, Python, Three.js, Remotion, Blender bpy, ffmpeg, Chrome sin pantalla).
   fuente: correo 25/12 07:47 UTC · registrada 2026-12-25T08:06
M0216 · regla · productora · Informes con 'Videos producidos' (MP4)
   Cada informe suma la sección 'Videos producidos' con los MP4 finales; Felipe viaja desde 27/12
   fuente: correo 26/12 20:28 · registrada 2026-12-26T20:33
M0245 · regla · productora · La primera frase de un Short afirma
   Desde los Shorts del 02/01, la 1.ª oración afirma algo concreto y la pregunta va en la 2.ª; guion_check.py falla si no. No rige para Roblox ni largos. Prueba con criterio en C007.
   fuente: orden C007 de Gerencia, 30/12 · registrada 2026-12-31T08:22

## preferencia
M0031 · preferencia · productora · Investigación de tendencias cada 2–5 días
   La hace el ciclo de Producción cuando pasaron 2 días o más; nunca más de 5.
   fuente: correo 03/12 · registrada 2026-12-10T18:54

## puntual
M0117 · puntual · productora · Logos nuevos del canal con Curio
   Felipe pidió un par de logos nuevos para el canal: el personaje principal (Curio) preguntándose algo con mímica. Hecho 17/12: 3 propuestas en brand/logos (A pensando con mano en el mentón, B la cara de Curio es el punto del ?, C Curio encogiéndose de hombros con ¿Y SI...?), dibujo vectorial propio (brand/logos/logos.py). Pendiente: que elija; recién ahí se reemplaza brand/avatar.png y se cambia en las cuentas.
   fuente: correo 16/12 22:36 · registrada 2026-12-16T23:04

## correccion
M0120 · correccion · productora · Récord de calor de Buenos Aires: 43,3 °C (1957)
   El banco (I051) decía 40,5 °C del 18/12/1995 como récord: falso. Récord = 43,3 °C el 29/01/1957 (Meteored con datos del SMN; Billiken 2025). 40,5 °C es un 2.º puesto compartido. Las fuentes no coinciden en el ranking 2.º/3.º (2022: 41,2 °C).
   fuente: ciclo Producción 17/12 · registrada 2026-12-17T08:07
M0241 · correccion · productora · Un año no va en escena numero
   La escena numero escribe 1973 como 1.973 (separador de miles). Los años van en escena texto.
   fuente: ciclo Producción 30/12 · registrada 2026-12-30T08:48

## conocimiento
M0104 · conocimiento · productora · Shorts rinden ~70x más que los largos en YouTube
   Al 13/12: 22 Shorts = 19.263 vistas (mediana 1.043, retención 48,7 %); 5 largos = 63 vistas (mediana 4, retención 29,5 %). Respalda la prioridad a los Shorts del 13/12.
   fuente: ciclo Producción 16/12 (t007) · registrada 2026-12-16T08:01
M0124 · conocimiento · productora [HIPÓTESIS] · Datos argentinos rinden más en TikTok e Instagram
   Al 17/12: en TikTok (23 piezas, mediana 375) las 3 más vistas son H (Vucetich 732, birome 631, yerba 581); en IG Vucetich 1.263 vs mediana 127. Solo 3 piezas H: hipótesis; no cambia el reparto H ≈ 1/5.
   fuente: ciclo Producción 18/12 (t008) · registrada 2026-12-18T08:03
M0186 · conocimiento · productora · Largo de 10 min = unas 2.200 palabras
   L006 y L007: 3,27 palabras por segundo con pausas. Para pasar los 600 s de R02 con margen, 2.150 a 2.400 palabras (unas 100 escenas).
   fuente: ciclo Producción 24/12 · registrada 2026-12-24T08:18
M0229 · conocimiento · productora [HIPÓTESIS] · t013: 36-42 s y cierre corto
   Una cuenta en español (unos 100 videos, sin control): 5 de 10 explicaciones de 36-42 s pasaron 5.000 vistas en YouTube, 0 de 15 de más de 50 s; el cierre largo tras la última revelación pierde casi a todos. Mirarlo con datos propios.
   fuente: t013, Truco Studio 16/12/2026 · registrada 2026-12-28T08:16
M0248 · conocimiento · productora · Origen del lenguaje del mate
   La lista famosa salió en 'El Fogonazo', sección de humor del diario Entre Ríos (Paraná, c. 1930-31), y pasó a almanaques y a Saubidet (1943). Fuente: Amaro Villanueva. Tomó algunos elementos tradicionales.
   fuente: ciclo Producción 31/12 · registrada 2026-12-31T08:22
M0257 · conocimiento · productora · ElevenLabs: desde el 01/01/2027 un carácter cuesta 1 crédito
   En diciembre costaba cerca de la mitad. Hoy: Short ≈ 810 créditos de voz y 380 de portada; largo de 7:30 ≈ 6.200. Dos Shorts por día y 2 largos por semana con portadas ≈ 125.000 por mes: queda justo en el cupo (124.532; tope propio 112.000).
   fuente: ciclo Producción 02/01/2027 · registrada 2027-01-02T08:23
M0261 · conocimiento · productora · Flechita del surtidor: no decir 'el primero del mundo'
   Jim Moylan (Ford, 1986) la propuso; modelos 1989. Los Mercedes W123 ya tenían una luz de reserva con forma de flecha hacia la tapa (The Autopian).
   fuente: ciclo Producción 02/01/2027 · registrada 2027-01-02T08:23

## decision
M0152 · decision · productora [HIPÓTESIS] · t009: ganchos con pregunta o creencia falsa, dato fuerte antes del s15
   20/12 (t009): Metricool 2026 da vista media de Shorts ~16 s. Guiones nuevos: gancho con pregunta o creencia falsa (no cifra), dato fuerte antes del segundo 15 además del remate en la 2.ª mitad, 30–45 s. Categoría E rinde -45 % en YouTube (n=6): menos Shorts de E.
   fuente: ciclo Producción 20/12 · registrada 2026-12-20T08:30
M0160 · decision · productora · Motor 2D: fase 0 cumplida el 21/12; sigue fase 1
   21/12: prueba Luna 2D filmada en Actions y revisada; correo enviado a Felipe. Próximo: fase 1 = tipos de escena de Shorts (numero, barras, comparacion, lista, iconos, mapa), stickers de ilustraciones.py como SVG, 2 escenarios por tema con arte2d.py, conexión en produce.py (motor=motor2d, respaldo Remotion) y Short piloto con los dos motores. Hueco 25/12 19:30 sin pieza: candidata I087 (sistema viral 21/12).
   fuente: ciclo Producción 21/12 · registrada 2026-12-21T08:11
M0167 · decision · productora · Largos: 1 por semana, lunes
   Se mantiene 1 largo semanal; jueves opcional en pausa: 6 largos con entre 1 y 9 vistas, muestra chica. Revisar con más datos.
   fuente: chat 22/12 · registrada 2026-12-22T02:16
M0170 · decision · productora · Motor 2D fase 1 cumplida con S051; sigue fase 2 paso 1
   S051 (sudor) es el piloto con motor2d: GATE PASS, audio aceptado, filmación 204 s en Actions, comparado con Remotion (research/motor2d/). Se ve más lleno y legible. Fase 2: alternar 1 Short motor2d y 1 Remotion por día hasta 5 de cada uno; medir % visto en YouTube (base 48,5 %).
   fuente: ciclo Producción 22/12 (C001) · registrada 2026-12-22T09:05
M0187 · decision · productora · L009 con voz Chatterbox (Marcos)
   ELEVENLABS_API_KEY sigue vacía en Actions y generar 105 frases una por una con el conector no se hizo; se usó el respaldo permitido el 13/12. Queda cupo de sobra (9.119 de 124.532).
   fuente: ciclo Producción 24/12 · registrada 2026-12-24T08:18

## error
M0169 · error · productora · El ícono del gancho tapaba el título y varias escenas quedaban vacías; GATE PASS
   qué: S050 (P037) con Remotion
   falló: El ícono del gancho tapaba el título y varias escenas quedaban vacías; GATE PASS no lo detecta
   causa: Un título de 3 palabras en 9:16 ocupa el lugar del ícono suelto; escena texto con personaje: false y un solo sticker
   solución: Usar objeto en la mano en vez de iconos en el gancho y sumar personaje y stickers; nueva versión en P038
   la próxima: Antes de subir un pedido, sacar cuadros con --still (Remotion) o --stills (motor2d) y mirarlos
   fuente: ciclo Producción 22/12 · registrada 2026-12-22T08:18
M0171 · error · productora · El texto de la banda salía cortado a los lados; miniatura_check no lo detecta
   qué: Portada 'diagonal' en 9:16 (S051, P038)
   falló: El texto de la banda salía cortado a los lados; miniatura_check no lo detecta
   causa: La letra se calcula para 3 líneas pero la banda mide 1,4 veces el ancho y el texto no se partía
   solución: Ancho del texto limitado a 0,88 W en vertical (Miniatura.jsx)
   la próxima: Sacar la portada con render.mjs --still antes de subir el pedido, sobre todo con composiciones nuevas en vertical
   fuente: ciclo Producción 22/12 · registrada 2026-12-22T09:05
M0199 · error · productora · P047 se subió antes de que llegaran los mp3 y dos voz_conector fallaron en el pu
   qué: Subir un pedido con voces del conector
   falló: P047 se subió antes de que llegaran los mp3 y dos voz_conector fallaron en el push
   causa: Otro ciclo hizo push a la vez y no se comprobó que los mp3 estuvieran en main
   solución: voz_conector.yml reintenta el push 5 veces; tts.py frena si falta una toma del manifiesto
   la próxima: Antes de subir el pedido, git pull y contar los mp3 de voz_el
   fuente: ciclo Producción 25/12 · registrada 2026-12-25T08:40
M0202 · error · productora · P047 quedó en fallo sin probar el arreglo
   qué: Corregir un pedido en reintentar mientras otra producción está en cola
   falló: P047 quedó en fallo sin probar el arreglo
   causa: La ejecución en cola volvió a correr P047 con el storyboard viejo y su resultado pisó el estado pendiente
   solución: Pedido nuevo con la versión corregida (P051) y la pieza que nunca corrió aparte (P050)
   la próxima: Un pedido por pieza; si hay otra ejecución en cola, corregir con un pedido nuevo y no reabrir el viejo
   fuente: ciclo Producción 25/12 · registrada 2026-12-25T11:12
M0224 · error · productora · Un comentario // agregado en medio de una línea larga anuló el resto de la línea
   qué: Corregir los párpados del reloj (bloques3d.js) y subir el pedido P059
   falló: Un comentario // agregado en medio de una línea larga anuló el resto de la línea; se subió el pedido antes de mirar los cuadros
   causa: El motor tiene varias instrucciones por línea y el still se miró después del push
   solución: Comentario /* */, corrida cancelada antes de filmar y pedido vuelto a subir
   la próxima: En archivos de líneas largas usar /* */, y mirar los cuadros ANTES del push que dispara la producción
   fuente: ciclo Producción 27/12 · registrada 2026-12-27T08:26
M0228 · error · productora · Se canceló la corrida, el workflow marcó reintentar y se relanzó solo; un pull c
   qué: Corregir la portada de S063 con el pedido P060 ya en marcha
   falló: Se canceló la corrida, el workflow marcó reintentar y se relanzó solo; un pull con autostash dejó marcas de conflicto en P060.json y se subieron
   causa: cancelar produce.yml dispara rescatar, que escribe el pedido y relanza; se hizo commit sin mirar el resultado del pull
   solución: Cancelar las dos corridas, dejar P060 en cancelado y subir P061 limpio
   la próxima: Mirar las portadas ANTES de subir el pedido. Si hay que cancelar, esperar a que termine, traer main, dejar ese pedido en cancelado y crear uno nuevo. Tras un pull con autostash, buscar marcas de conflicto antes del commit
   fuente: ciclo Producción 28/12 · registrada 2026-12-28T08:16
M0230 · error · productora · Buffer dejó de publicar en YouTube con el plan gratis
   qué: Publicar L009 en YouTube por Buffer el 28/12 21:50
   falló: Rechazado por límite diario, aunque habían pasado 24 h 10 min; el 29/12 respondió que la publicación automática en YouTube no está disponible en el plan gratis por ahora
   causa: Cambio del plan gratis de Buffer; no lo confirmó ninguna página abierta
   solución: Subida privada por Composio con publishAt (pipeline/composio_youtube.py) y posts de Buffer a borrador
   la próxima: No reprogramar YouTube en Buffer; tener siempre 1 pieza subida por adelantado por Composio
   fuente: ciclo Producción 29/12 · registrada 2026-12-29T08:24
M0231 · error · productora · Windsor pausó las lecturas
   qué: Pedir a Windsor las filas de YouTube de la mañana
   falló: Lecturas pausadas: 4 cuentas conectadas y el plan gratis incluye 1
   causa: Cambio de límite del plan gratis de Windsor
   solución: YouTube por la API y Analytics con Composio; Instagram y TikTok por métricas de Buffer; pipeline/filas_sin_windsor.py
   la próxima: No desconectar cuentas ni pagar; las acciones de Windsor siguen andando
   fuente: ciclo Producción 29/12 · registrada 2026-12-29T08:24
M0239 · error · productora · La segunda corrida (S068) quedó cancelada
   qué: Disparar voz_conector.yml tres veces seguidas
   falló: La segunda corrida (S068) quedó cancelada
   causa: El grupo de concurrencia guarda una sola corrida en espera: la tercera desplaza a la segunda
   solución: Se volvió a disparar S068 al terminar las otras
   la próxima: Disparar de a dos como mucho, o juntar varias piezas en el campo frases de un solo disparo
   fuente: ciclo Producción 30/12 · registrada 2026-12-30T08:48
M0240 · error · productora · El mismo trabajo tomó también el largo y los resultados de los Shorts tardaron m
   qué: Subir el pedido del largo (P064) mientras producía los Shorts (P063)
   falló: El mismo trabajo tomó también el largo y los resultados de los Shorts tardaron más de una hora en llegar a main
   causa: produce.py hace git pull al empezar a producir y recorre todos los pedidos pendientes; los resultados se guardan recién al final
   solución: Los MP4 ya estaban en el release (solo se crean con GATE PASS) y se revisaron ahí
   la próxima: Subir el pedido del largo cuando los Shorts ya estén listos y programados, o al menos después de que arranque el paso Producir pedidos
   fuente: ciclo Producción 30/12 · registrada 2026-12-30T08:48
M0247 · error · productora · Las 2 subidas fueron aceptadas y después YouTube borró el video; la primera qued
   qué: Subir S055 a YouTube por Composio
   falló: Las 2 subidas fueron aceptadas y después YouTube borró el video; la primera quedó en uploadStatus failed
   causa: Desconocida: el archivo coincide con el sha del PASS y se decodifica entero; S057 y S033, subidas igual, quedaron procesadas
   solución: S057 tomó el horario del 02/01; S055 queda sin lugar en YouTube
   la próxima: Después de cada subida esperar cerca de 1 minuto y confirmar processed antes de darla por hecha
   fuente: ciclo Producción 31/12 · registrada 2026-12-31T08:22
M0253 · error · productora · faster-whisper: open() got an unexpected keyword argument metadata_errors
   qué: Voz de P068 en Actions
   falló: faster-whisper: open() got an unexpected keyword argument metadata_errors
   causa: PyAV 19.2.0 salió ese día y no es compatible; las dependencias no tenían versión fija
   solución: av==18.1.1 en requirements.txt y workflows
   la próxima: Al fijar una versión, comprobar que acepte el Python del runner (3.11): la 19.1.0 pide 3.12 y costó 2 corridas más
   fuente: ciclo Producción 01/01/2027 · registrada 2027-01-01T09:36
M0258 · error · productora · GATE FAIL por R10 después de filmar: título de 71 caracteres
   qué: Producir S073 (P070)
   falló: GATE FAIL por R10 después de filmar: título de 71 caracteres
   causa: guion_check no miraba el largo del título
   solución: Título acortado y pedido reenviado; guion_check.py ahora falla con más de 70
   la próxima: Todo lo que el GATE puede rechazar por texto se controla antes de subir el pedido
   fuente: ciclo Producción 02/01/2027 · registrada 2027-01-02T08:23

## metodo
M0085 · metodo · productora · Cupo de Buffer: 10 programados por canal
   Al 14/12 había 9 posts de YouTube y 8 de IG/TikTok programados hasta el 18/12; P026 entra justo para el 18/12 y lo del 19/12 se programa cuando salgan los del 14-15/12. Contar programados por canal antes de agregar.
   fuente: ciclo Producción 14/12 · registrada 2026-12-14T08:00
M0128 · metodo · productora · Orden 18/12 estrategia viral llegó con P032 en curso
   S044/S045 se escribieron antes de leer la orden del 18/12 00:55 (r017; commit 11:06 UTC). No se rehicieron (la orden lo dice); se agregaron gancho.evaluacion/mejora, retencion, loop y compartible en su meta (GUION OK). Desde el 19/12 todo guion sigue r017 desde el principio.
   fuente: ciclo Producción 18/12 · registrada 2026-12-18T08:30
M0158 · metodo · productora · Motor 2D: cómo filmar y fabricar arte
   motor2d/render.mjs (misma interfaz que render/render.mjs) filma con playwright-core + Chrome del runner (SwiftShader), 2 páginas en paralelo, JPEG→ffmpeg; Luna 2D 13,1 s = 393 cuadros en 62 s (≈0,16 s/cuadro). Arte con motor2d/blender/arte2d.py (bpy 4.5, Cycles emisión plana + Freestyle, ~6 s por capa 2048x1024). Fuente Anton desde npm @fontsource/anton (github.com/google/fonts no es accesible desde la sesión). Los workflows necesitan apt-get install ffmpeg (el runner no lo trae).
   fuente: ciclo Producción 21/12 · registrada 2026-12-21T08:08
M0168 · metodo · productora · Voz por conector: dos vencimientos = dos disparos
   Si las URLs firmadas de ElevenLabs traen Expires distintos (se redondean por hora), voz_conector.yml se dispara una vez por cada Expires. La URL corta (Expires, KeyName, Signature) está en media[].url. No esperar más de ~110 s en un solo comando.
   fuente: ciclo Producción 22/12 · registrada 2026-12-22T08:18
M0172 · metodo · productora · C002: Short diario por Windsor desde el release
   upload_video acepta https://github.com/felipin612/Ysi-./releases/download/p-<ID>/<ID>.mp4 (privado + publish_at 12:30 ART) y después update_video_thumbnail con <ID>_mini.jpg del release. Primer uso 22/12: S037 (a_2a56aUQ0M).
   fuente: ciclo Producción 22/12 · registrada 2026-12-22T09:05
M0184 · metodo · productora · Voces por conector: usar voz_entradas.py
   Desde el 24/12 content_url y download_url del conector traen response-content-disposition y no sirven para voz_conector.yml; thumbnail_url conserva la URL simple. pipeline/voz_entradas.py arma manifiesto y entradas (la salida va fuera del repo).
   fuente: ciclo Producción 24/12 · registrada 2026-12-24T08:18
M0185 · metodo · productora · Revisar un largo antes de producir: render/stills.mjs
   Un cuadro por escena con un solo bundle (105 cuadros en 72 s). En L009 mostró 60 de 105 escenas iguales (tarjeta blanca), Saturno como Tierra y stickers automáticos fuera de tema (trofeo, tarjeta de crédito). Con dur fijo y sin acentos el gancho parece cortado; con acentos de ritmo.py no.
   fuente: ciclo Producción 24/12 · registrada 2026-12-24T08:18
M0201 · metodo · productora · Estilo pueblo de bloques en motor2d
   motor2d/web/estilos/roblox.js con estilo_visual roblox; prueba motor2d/pruebas/pueblo_bloques.json. Falta probar la voz, sonido huss propio y la primera pieza (C005).
   fuente: ciclo Producción 25/12 · registrada 2026-12-25T08:40
M0212 · metodo · productora · Clon de la tarea arranca en HEAD suelto
   Al empezar: git checkout main && git merge --ff-only origin/main. Usar git pull --rebase antes de cada push: el ciclo de correo corre al mismo tiempo (26/12 cambió personaje.js a mitad del ciclo y hubo que volver a mirar los cuadros).
   fuente: ciclo Producción 26/12 · registrada 2026-12-26T08:11
M0220 · metodo · productora · Roblox 3D: estilo bloques3d en motor2d
   estilo_visual bloques3d (motor2d/web/estilos/bloques3d.js, Three.js en perspectiva). Cada escena se describe con datos: cam, mira, fov, actores, noche, ojo, respira, apagon. 57,5 s = 15 min de filmación con 2 páginas. Ejemplo: media/S062/storyboard.json. Detalle: research/r022_bloques_3d.md.
   fuente: ciclo Producción 27/12 · registrada 2026-12-27T08:26
M0221 · metodo · productora · ElevenLabs: listas de frases y tiempos de palabra
   Una lista de texto por pieza + un nodo tts conectado (creative_add_flow_node devuelve error de esquema, pero crea el nodo: buscarlo con creative_get_flow por label) y creative_run_flow_nodes genera todas las frases de una vez. El estado trae los tiempos de cada palabra en media[].words: sirven para calcular la duración y sincronizar gestos antes de producir.
   fuente: ciclo Producción 27/12 · registrada 2026-12-27T08:26
M0222 · metodo · productora · Portada con arte propio (imagen)
   meta.miniatura.imagen = portadas/<ID> usa render/public/portadas/<ID>_v.jpg y _h.jpg a cuadro completo, sin texto; Miniatura.jsx pone el texto. Para piezas 3D, sacar un cuadro del motor: cero créditos.
   fuente: ciclo Producción 27/12 · registrada 2026-12-27T08:26
M0223 · metodo · productora · Buffer: subir el video antes de crear el post
   create_post ya no acepta URL: primero upload_asset con la URL de la rama publicar, después assets [{video:{id, metadata:{thumbnailOffset:0}}}].
   fuente: ciclo Producción 27/12 · registrada 2026-12-27T08:26
M0226 · metodo · productora · Imágenes de ElevenLabs para portadas
   creative_generate_image (gpt-image-2.5-sunburst, 9:16, sin texto) = 95 créditos. Desde la nube no se puede bajar: voz_conector.yml tiene la entrada imagenes (ID=sesion/generacion/firma de preview_content.webp, mismo Expires que las frases). Recortar a <ID>_v.jpg y <ID>_h.jpg en render/public/portadas y poner miniatura.imagen.
   fuente: ciclo Producción 28/12 · registrada 2026-12-28T08:16
M0232 · metodo · productora · YouTube por Composio con hora de salida
   YOUTUBE_MULTIPART_UPLOAD_VIDEO en privado y PUT videos?part=status con publishAt y containsSyntheticMedia por proxy_execute. Funcionó con 95 MB (L009) y dos Shorts. Comparar el sha256 del release con el del GATE PASS antes de subir.
   fuente: ciclo Producción 29/12 · registrada 2026-12-29T08:24
M0233 · metodo · productora · Portada vertical desde una imagen horizontal de ElevenLabs
   gpt-image-2.5-sunburst devuelve 1280x720 y la vista previa es 1024x576. Pedir fondo de rayos de dos colores lisos, recortar al personaje y redibujar los rayos en 1080x1920. Para 16:9, correr el personaje a la derecha: el texto va a la izquierda.
   fuente: ciclo Producción 29/12 · registrada 2026-12-29T08:24
M0234 · metodo · productora · Guion largo: evitar tramos planos
   guion_check falla con 2 tramos de 3 frases que terminan en punto y tienen largo parecido. En un largo de 90 escenas salieron 25. Unir 'Capítulo dos:' con el título, y alternar preguntas y exclamaciones desde el primer borrador.
   fuente: ciclo Producción 29/12 · registrada 2026-12-29T08:24
M0237 · metodo · productora · Stickers grandes en Remotion (grande: true)
   En escenas texto y pregunta, stickers [{n, t: 0.2, grande: true}] ponen el dibujo de protagonista: 9:16 entre la tarjeta y el personaje; 16:9 arriba de la tarjeta. Llena las escenas vacías. Primer uso S067 y L010.
   fuente: ciclo Producción 30/12 · registrada 2026-12-30T08:48
M0238 · metodo · productora · Dibujos nuevos 30/12
   motor2d animados: birome_tapa, tapa_mordida, aire_tapado, aire_pasa, birome_costado, birome_tinta. Remotion: auto_horno, tablero_sol, ventanilla, tapa_birome, eclipse_anillo, abeja, jirafa, coral, anteojos_eclipse, concorde.
   fuente: ciclo Producción 30/12 · registrada 2026-12-30T08:48
M0246 · metodo · productora · Cupo de YouTube en Composio agotado: qué sigue andando
   El cupo es compartido y responde de a ratos. Repetir solo el paso de programar (PUT status), nunca la subida. YOUTUBE_BATCH_GET_VIDEO_STATS y YOUTUBE_QUERY_ANALYTICS siguen respondiendo: filas_sin_windsor.py <carpeta> --batch. Confirmar siempre uploadStatus=processed.
   fuente: ciclo Producción 31/12 · registrada 2026-12-31T08:22
M0255 · metodo · productora · Largos con motor 2D en 16:9
   L010: 591 s filmados en 60 min en total. Detalle en motor2d/README.md y skills/largo-explicativo. Recortar un largo: sacar escenas enteras y revisar guion_check (quedan tramos planos en las uniones).
   fuente: ciclo Producción 01/01/2027 · registrada 2027-01-01T09:36

