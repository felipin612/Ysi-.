<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · estadisticas

## preferencia
M0030 · preferencia · estadisticas · Conclusiones con datos suficientes
   No cambiar estrategia por un solo video: >= 5 publicaciones comparables o >= 14 días; cambios en research/ con datos.
   fuente: CLAUDE.md (mejora continua) · registrada 2026-12-10T18:54

## correccion
M0102 · correccion · estadisticas · Asunto exacto del informe diario
   El asunto es '¿Y SI...? | INFORME DIARIO DE LA PRODUCTORA'. El 15/12 se envió como 'INFORME DIARIA' (error de tipeo): copiar el asunto literal de CLAUDE.md antes de enviar.
   fuente: ciclo informe 15/12 · registrada 2026-12-15T19:57
M0123 · correccion · estadisticas · Envío de correo por Gmail: HTML inline
   
   fuente: ciclo informe 17/12 · registrada 2026-12-17T20:00
M0162 · correccion · estadisticas · Windsor limita a 30 días de historia
   Windsor (cuenta de prueba) solo entrega 30 días de historia: consultas desde el 20/11 fallaron. Pedir ventanas dentro de 30 días y guardar el histórico en data/stats.
   fuente: ciclo informe 21/12 · registrada 2026-12-21T20:00
M0183 · correccion · estadisticas · Windsor YouTube: 22 y 23/12 llegan con retraso; seguidores diarios de IG y TikTok no entregados
   Mostrar 'sin datos' para esos días; TikTok: el total de seguidores de la cuenta (3) manda sobre los atribuidos a videos (2)
   fuente: ciclo informe 23/12 19:30 ART · registrada 2026-12-23T19:30
M0205 · correccion · estadisticas · Largos de YouTube fuera de la consulta diaria
   dos largos (02 y 04/12) no vinieron en la consulta por video del 25/12; la consulta de hoy trae 6 largos. no reusar cifras de informes anteriores; decirlo como sin datos.
   fuente: ciclo informe 25/12 19:30 ART · registrada 2026-12-25T19:29
M0235 · correccion · estadisticas · Stats sin Windsor
   Windsor pausó las lecturas (plan gratis, 4 cuentas). Estadísticas por Composio (YouTube, datos de la mañana) y Buffer (TikTok/IG) con pipeline/filas_sin_windsor.py. El script toma un solo bloque de edges: combinar TikTok e IG en uno antes de correrlo.
   fuente: ciclo informe 29/12 19:30 ART · registrada 2026-12-29T19:27
M0244 · correccion · estadisticas · Fuente del snapshot con rótulo fijo Windsor
   snapshot.py escribe 'Windsor get_data' como fuente fija aunque los datos vengan de Composio/Buffer. Corregido a mano en data/stats/2026-12-30.json. Al armar snapshots sin Windsor, revisar el campo fuente.
   fuente: ciclo informe 30/12 20:00 ART · registrada 2026-12-30T20:02
M0249 · correccion · estadisticas · Adjunto del informe: tope 10 MB desde la sesión
   La ruta de .adjuntos/ no se acepta por referencia y el tope desde la sesión es 10 MB. Mandar la copia liviana (S069_liviano, 3 MB) copiada a la carpeta de trabajo de la sesión y dar el enlace del original. No pasar el mismo ID dos veces a adjunto_informe.py.
   fuente: informe 31/12 20:00 · registrada 2026-12-31T20:01

## conocimiento
M0048 · conocimiento · estadisticas · Windsor TikTok: daily_total_followers_count es total del día
   En tiktok_organic, daily_total_followers_count devuelve el total de seguidores del día (0 el 02/12, 2 el 11/12); followers_count es el crecimiento neto. Windsor no devolvió filas de YouTube del canal para 10 y 11/12 en la consulta del 11/12.
   fuente: Consulta Windsor 11/12 19:25 ART · registrada 2026-12-11T19:26
M0054 · conocimiento · estadisticas · Windsor YouTube sin filas de canal 11 y 12/12
   En la consulta del 12/12 el canal diario de YouTube llegó hasta el 10/12 (1.765 vistas). 11 y 12/12 siguen sin filas, igual que en la del 11/12 para 10 y 11/12. Los videos de YouTube llegan hasta el 10/12.
   fuente: consulta Windsor 12/12 ~19:20 ART · registrada 2026-12-12T19:27
M0084 · conocimiento · estadisticas · Windsor YouTube llega con 2 días de retraso
   En la consulta del 13/12 el canal diario de YouTube trajo el 11/12 (1.511 vistas) y no el 12/12. Por video llega hasta el 11/12.
   fuente: consulta Windsor 13/12 19:24 ART · registrada 2026-12-13T19:31

## error
M0053 · error · estadisticas · La herramienta mcp__claude-code-remote__add_repo no existe en esta sesión (ToolS
   qué: Agregar el repo felipin612/Ysi-. con add_repo en el ciclo de estadísticas 12/12
   falló: La herramienta mcp__claude-code-remote__add_repo no existe en esta sesión (ToolSearch no la encuentra)
   causa: La sesión de tarea programada no expone esa herramienta
   solución: El repo ya estaba clonado en /home/claude/ysi-. (HEAD desacoplado, último commit a03a53a); se trabajó sobre esa copia
   la próxima: Antes de pedir add_repo, verificar si el repo ya está en el disco y en qué estado está
   fuente: ciclo estadísticas 12/12 19:20 ART · registrada 2026-12-12T19:27
M0083 · error · estadisticas · La herramienta mcp__claude-code-remote__add_repo no aparece en la sesión; git pu
   qué: add_repo no disponible en la sesión del informe de estadísticas (13/12)
   falló: La herramienta mcp__claude-code-remote__add_repo no aparece en la sesión; git pull --ff-only falló porque el repo está con HEAD separado
   causa: La sesión no expone add_repo y la copia local del repo quedó en HEAD separado
   solución: Trabajar sobre la copia local /home/claude/ysi-. (último commit 7c4a17d) y avisar en el informe
   la próxima: Antes de confiar en la copia local, comprobar la rama; si hay HEAD separado, no hacer pull sin revisar
   fuente: ciclo estadísticas 13/12 19:20 ART · registrada 2026-12-13T19:31
M0092 · error · estadisticas · Herramienta add_repo no visible en la tarea de estadísticas
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: tarea programada 14/12 19:23 ART · registrada 2026-12-14T20:00
M0103 · error · estadisticas · Asunto mal tipeado en el correo diario
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: ciclo informe 15/12 · registrada 2026-12-15T19:57
M0110 · error · estadisticas · Buffer lo tiene en estado error: límite diario de YouTube; no se publicó
   qué: Informe 16/12: L007 (largo 18:00) figuraba 'programado' en state.json y no se verificó en Buffer
   falló: Buffer lo tiene en estado error: límite diario de YouTube; no se publicó
   causa: El estado se tomó del registro local sin consultar Buffer; el cupo diario de YouTube ya estaba usado (S028 12:30 rechazado)
   solución: Verificado con Buffer get_post; registro corregido a error; alerta a Felipe; evento crítico
   la próxima: Antes de reportar un post como programado o publicado, consultar Buffer (get_post) y no fiarse del estado local
   fuente: ciclo estadísticas 16/12 19:30 ART · registrada 2026-12-16T19:31
M0112 · error · estadisticas · Exit 143: el comando superó el timeout de 2 min
   qué: sleep 120 en Bash para esperar Windsor
   falló: Exit 143: el comando superó el timeout de 2 min
   causa: Espera mayor al timeout por defecto de Bash
   solución: Usar esperas de 100 s o menos, o timeout explícito
   la próxima: Con Bash, esperas ≤ 100 s; las tareas de Windsor igual llegan por notificación
   fuente: ciclo estadísticas 16/12 19:27 ART · registrada 2026-12-16T19:31
M0130 · error · estadisticas · Snapshot sin claves de aprendizaje
   qué: Snapshot de estadísticas sin cruce con las técnicas
   falló: aprendizaje.py cruzó 0 publicaciones con el snapshot del 18/12 (primera versión)
   causa: El script lee claves youtube.por_video (tipo 'short') y tiktok_organic.publicaciones (video_id); el snapshot tenía otras claves
   solución: Se agregaron esas claves al snapshot con los mismos datos; Instagram queda fuera del cruce por no tener hora de publicación
   la próxima: Antes de correr aprendizaje.py, revisar que el snapshot tenga por_video y publicaciones con video_id
   fuente: ciclo estadísticas 18/12 19:30 · registrada 2026-12-18T19:29
M0131 · error · estadisticas · L001 y L002 fuera de Windsor
   qué: Windsor no devuelve L001 ni L002 en la consulta por video
   falló: Consulta youtube por video 02/12-17/12: solo 4 largos (L003 a L006); L001 y L002 ausentes
   causa: No verificada (conector o ventana). El informe del 17/12 les asignaba cifras que no se pueden confirmar
   solución: Se anota en el informe como sin datos; se reconsulta en el próximo ciclo
   la próxima: No reusar cifras de un informe anterior si la consulta de hoy no las trae
   fuente: ciclo estadísticas 18/12 19:30 · registrada 2026-12-18T19:29
M0146 · error · estadisticas · El análisis salió vacío pese a tener datos de YouTube
   qué: aprendizaje.py cruzó 0 de 24 Shorts en el informe del 19/12
   falló: El análisis salió vacío pese a tener datos de YouTube
   causa: El snapshot tenía los videos en youtube.videos y no en youtube.por_video, que es la clave que lee el script
   solución: Se agregó youtube.por_video (video_id, tipo, vistas, pct_visto_medio) al snapshot y se reejecutó
   la próxima: Todo snapshot de data/stats debe traer youtube.por_video, tiktok_organic.publicaciones con video_id y publicado, e instagram.publicaciones con publicado_art y saltado_3s_pct (ver pipeline/aprendizaje.py)
   fuente: ciclo estadísticas 19/12 · registrada 2026-12-19T19:30
M0175 · error · estadisticas · Se envió a las 19:28 ART, sin esperar hasta las 20:00 como pide la tarea (espera
   qué: Informe diario 22/12: correo enviado antes de las 20:00 ART
   falló: Se envió a las 19:28 ART, sin esperar hasta las 20:00 como pide la tarea (esperar si termino antes de las 19:58)
   causa: Se redactó el informe antes de la hora y no se revisó el horario antes de enviar
   solución: Informar a Felipe en la respuesta; no reenviar para no duplicar
   la próxima: Antes de enviar el informe, comprobar la hora ART; si es antes de las 19:58, esperar hasta las 20:00
   fuente: tarea programada informe 22/12 · registrada 2026-12-22T19:28
M0181 · error · estadisticas · S040 y S041 siguen en borrador con horario pasado; leyendas 'Video completo en Y
   qué: Ciclo de informe 23/12: borradores vencidos y leyendas R15
   falló: S040 y S041 siguen en borrador con horario pasado; leyendas 'Video completo en YouTube' en delfines (08/12) y tiburón (11/12) sin largo del tema
   causa: No confirmada para los borradores (sin evento en data/events); R15 no se revisó en leyendas ya publicadas
   solución: Quedó abierto en el informe para Producción (08:00). Ninguna corrección desde el ciclo de informe
   la próxima: Revisar en cada informe borradores vencidos y leyendas contra la regla R15
   fuente: ciclo informe 23/12 19:30 ART · registrada 2026-12-23T19:30
M0182 · error · estadisticas · No corrió: el snapshot no trae por publicación los IDs de TikTok/YouTube ni el s
   qué: aprendizaje.py en el ciclo de las 19:30
   falló: No corrió: el snapshot no trae por publicación los IDs de TikTok/YouTube ni el salto a 3 s de Instagram
   causa: El snapshot se arma por plataforma, no por publicación
   solución: Pendiente. Guardar video_id por publicación y salto a 3 s en data/stats
   la próxima: Antes de cerrar el ciclo, verificar que el snapshot tiene los campos que cruza aprendizaje.py
   fuente: ciclo informe 23/12 19:30 ART · registrada 2026-12-23T19:30
M0203 · error · estadisticas · Snapshot rechazado por campos incompletos en la primera consulta
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: ciclo informe 25/12 19:30 ART · registrada 2026-12-25T19:29
M0204 · error · estadisticas · Informe del 24/12 no enviado: ACCESS_DENIED de la tarea
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: diario de gerencia 24/12 21:xx ART · registrada 2026-12-25T19:29
M0243 · error · estadisticas · Adjunto de S067 no enviado a Gmail
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: ciclo informe 30/12 20:00 ART · registrada 2026-12-30T20:02

## metodo
M0056 · metodo · estadisticas · Windsor get_data en segundo plano: esperar con Bash y leer notificaciones
   get_data puede volver como tarea en segundo plano (task-notification). Esperar con sleep corto y ReadNotifications. Un segundo get_data con los mismos parámetros devuelve el mismo resultado; no hace falta repetirlo.
   fuente: ciclo estadísticas 12/12 · registrada 2026-12-12T19:27
M0093 · metodo · estadisticas · Windsor: 6 consultas en paralelo con get_data
   Lanzar youtube (canal y por video), tiktok_organic (diario y por video) e instagram (diario y por media) en un solo bloque con date_from 2026-12-01 y date_to 2026-12-14. Todas volvieron en segundo plano en 2 a 4 min y se leyeron con las notificaciones; ninguna repitió consulta. El canal de YouTube trajo 12/12 y no 13/12 ni 14/12.
   fuente: tarea programada 14/12 19:23 ART · registrada 2026-12-14T20:00
M0111 · metodo · estadisticas · Windsor: 6 consultas en segundo plano, leer notificaciones
   get_data con 6 pulls en un solo bloque (youtube canal y por video, tiktok_organic diario y por video, instagram diario y por media): todas volvieron en 1-3 min como task-notification. Los resultados llegan inline en la notificación, no en archivo.
   fuente: ciclo estadísticas 16/12 19:25 ART · registrada 2026-12-16T19:31
M0133 · metodo · estadisticas · Umbral de aprendizaje por tema
   Con 5 contra 5 publicaciones el aprendizaje ya saca conclusiones preliminares, pero siguen siendo pistas para la estrategia (regla de mejora continua: 5 publicaciones o 14 días). No cambiar estrategia con esa muestra.
   fuente: CLAUDE.md mejora continua; ciclo estadísticas 18/12 · registrada 2026-12-18T19:29

