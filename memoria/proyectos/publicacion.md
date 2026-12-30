<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · publicacion

## regla
M0134 · regla · publicacion · Publicar sin pedir permiso, con descripción, miniatura y etiquetas
   Felipe: 'NO pidas permiso en nada. utiliza buffer y composio para publicar con la descripcion, miniatura y todo eso'. Buffer publica/programa; al salir el video de YouTube, miniatura <ID>_mini.jpg y meta.etiquetas por Composio (respaldo Windsor 133864 si hay quotaExceeded). Siguen las reglas que nunca se rompen.
   fuente: chat 19/12 02:30 · registrada 2026-12-19T02:26

## preferencia
M0028 · preferencia · publicacion · Ritmo de cortos
   2 cortos por día: YouTube Shorts + Reels 12:30 y 19:30; TikTok 13:00 y 21:00. Jarvis programa todo él mismo en Buffer.
   fuente: aprobado 02/12 + recordatorio 06/12 · registrada 2026-12-10T18:54
M0143 · preferencia · publicacion · Publicaciones manuales de Felipe en Buffer no son alerta
   Felipe a veces publica videos a mano desde Buffer. No tratarlo como falla ni alerta, no duplicar.
   fuente: correo 19/12 19:25 · registrada 2026-12-19T19:39

## puntual
M0225 · puntual · publicacion · Pausa Roblox incluye lo ya programado (S062 a borrador)
   S062 (Roblox 3D) pasado a borrador en IG y TikTok el 27/12 tarde: la pausa de Roblox en Buffer incluye lo ya programado antes de la orden. Reprogramar solo cuando Felipe elija la voz.
   fuente: correo 27/12 13:06 · registrada 2026-12-27T15:16

## correccion
M0166 · correccion · publicacion · El límite de YouTube es del plan gratis de Buffer: 1 por día
   Buffer gratis permite 1 publicación de YouTube por canal cada 24 h (el error lo dice y la ayuda lo confirma). No es un límite de YouTube ni falta verificar el teléfono. Windsor gratis suma 1 subida por día. Combinación: Buffer 19:30 + Windsor 12:30 (C002). Corrige M0101, M0108 y M0109.
   fuente: Buffer API y ayuda de Buffer, 22/12 · registrada 2026-12-22T02:16

## conocimiento
M0052 · conocimiento · publicacion [HIPÓTESIS] · Buffer create_post acepta video por URL
   assets: [{video: {url: <raw publicar>, metadata: {thumbnailOffset: 0}}}] funciona sin upload_asset (7 posts creados 12/12).
   fuente: ciclo Vigilancia 12/12 tarde · registrada 2026-12-12T15:18
M0118 · conocimiento · publicacion [HIPÓTESIS] · YouTube: 1 subida cada 24 h (desde 14/12)
   Los 5 rechazos de YouTube desde el 14/12 (S024, S026, S028, L007 y antes) ocurrieron todos con una subida en las 24 h previas (17 a 22,5 h). Regla operativa: espaciar las subidas de YouTube al menos 24 h (+30 min de margen cuando se pueda). 17/12: S031 a 17:30, L007 al 21/12 20:00, S026 al 27/12 20:00. No verificado si exactamente 24 h alcanza.
   fuente: ciclo Producción 17/12 · registrada 2026-12-17T08:07
M0125 · conocimiento · publicacion · Instagram no recomienda IA realista sin etiqueta (desde 02/12)
   Contenido realista con IA (incluido audio) sin etiqueta deja de recomendarse a no seguidores; reincidir puede quitar la recomendación de toda la cuenta. Mantener isAiGenerated: true en todos los Reels.
   fuente: ciclo Producción 18/12 (t008; Cut.Pro, Stack Influence, Kontentino) · registrada 2026-12-18T08:03
M0129 · conocimiento · publicacion [HIPÓTESIS] · YouTube vía Buffer: isAiGenerated quedó false en S031
   S031 (publicado 17/12) figura en Buffer con youtube.isAiGenerated=false aunque el manual pide true. Al crear posts de YouTube, verificar con get_post que quede en true.
   fuente: ciclo Vigilancia 18/12 15:15 · registrada 2026-12-18T15:15
M0135 · conocimiento · publicacion · Composio YouTube: cupo compartido agotado; Analytics sí funciona
   19/12 02:20 ART: YouTube Data API por Composio respondió 403 quotaExceeded (canal, videos, comentarios, miniatura); YouTube Analytics (QUERY_ANALYTICS) funciona. Herramientas de subida/edición de Composio no aceptan publishAt. Windsor update_video_thumbnail funcionó (canal acepta miniaturas personalizadas).
   fuente: auditoría 19/12 · registrada 2026-12-19T02:26
M0137 · conocimiento · publicacion · Envío inmediato de madrugada choca con el límite de YouTube
   19/12 02:17 ART S034 salió 'ahora' en IG y TikTok, pero su post de YouTube quedó en error (límite diario: L008 se había subido esa madrugada). Reprogramado al 22/12 19:30 (día libre). Antes de un envío inmediato a YouTube, contar subidas de las 22–24 h previas.
   fuente: ciclo Producción 19/12 · registrada 2026-12-19T08:05
M0141 · conocimiento · publicacion · Composio YouTube sin cupo también a la tarde
   Composio YouTube Data API seguía en quotaExceeded el 19/12 15:15 ART (después de la renovación de las 05:00): el cupo compartido se agota en el día. Windsor update_video_thumbnail/update_video_details funcionan como respaldo (S031, S027).
   fuente: ciclo Vigilancia 19/12 tarde · registrada 2026-12-19T15:16
M0150 · conocimiento · publicacion · Envío manual de Felipe deja huecos en el calendario
   19/12 19:13–19:18 ART Felipe publicó desde Buffer S035–S039 (IG/TikTok) y S024 (YouTube), que estaban programados para 20–23/12. No es alerta (orden 19/12), pero el ciclo siguiente debe revisar list_posts (sent) y rellenar los horarios vacíos con piezas listas (20/12: S045 y S047 a IG/TikTok, S036 a YouTube) y reacomodar el calendario.
   fuente: ciclo Producción 20/12 · registrada 2026-12-20T08:12

## decision
M0153 · decision · publicacion · Reservar cupo de YouTube en Buffer para el largo
   Con YouTube 9/10 en Buffer se deja 1 cupo libre para el largo de la semana (L009 28/12) antes de sumar Shorts del backlog; S037/S038 ya no están en la rama publicar (se usa el siguiente con archivo o el asset ya subido a Buffer).
   fuente: ciclo vigilancia 20/12 15:15 · registrada 2026-12-20T15:17

## error
M0037 · error · publicacion · Buffer rechazó el 3.er post de YouTube del día (S015)
   qué: Programar S015 en un día con largo
   falló: daily posting limit de YouTube en Buffer
   causa: Buffer limita los posts diarios por canal de YouTube
   solución: El corto de las 19:30 en días de largo va por Windsor upload_video
   la próxima: Contar los posts de YouTube del día antes de programar
   fuente: CLAUDE.md 09/12 · registrada 2026-12-10T18:54
M0101 · error · publicacion · YouTube rechaza Shorts con 1 subida en 24 h
   qué: S026 YouTube 15/12 13:00 por Buffer
   falló: daily posting limit con solo L006 (18:05 del 14/12) en las 24 h previas
   causa: Desconocida: el límite real del canal es más bajo que 'máx. 2 en 24 h' (hipótesis: canal sin verificación por teléfono)
   solución: Reprogramado una vez al 22/12 12:30; alerta a Felipe
   la próxima: No programar más de 1 Short de YouTube por día además de los largos hasta tener datos; contar también los largos. La subida de Windsor de S025 (14/12) quedó sin hacer: el ciclo de las 19:30 debe ejecutarla o anotarla
   fuente: ciclo Vigilancia 15/12 tarde · registrada 2026-12-15T15:17
M0108 · error · publicacion · daily posting limit con 1 sola subida (S027 15/12 19:30) en las 24 h previas
   qué: S028 YouTube 16/12 12:30 por Buffer
   falló: daily posting limit con 1 sola subida (S027 15/12 19:30) en las 24 h previas
   causa: Límite de YouTube más estricto de lo previsto: 3 días seguidos falla el Short de la mañana (~17-19 h después de la subida anterior); los de 19:30 y los largos 18:00 (≥22 h después) salen
   solución: Reprogramado una vez al 24/12 19:30; todos los Shorts de YouTube movidos a 19:30, 1 subida por día; sin Windsor extra en días de largo
   la próxima: Espaciar subidas de YouTube ≥22 h; un solo video de YouTube por día, a la noche
   fuente: ciclo Vigilancia 16/12 tarde · registrada 2026-12-16T15:17

## metodo
M0097 · metodo · publicacion · Cupo Buffer 15/12: S035 YouTube pendiente
   Con 10 programados por canal, S035 YouTube (19/12 19:30) se programa recién cuando sale S026 (15/12 13:00). 20/12 12:30 de YouTube lo ocupa S024: S036 debe ir a otro horario o por Windsor tras contar las subidas de 24 h.
   fuente: ciclo Producción 15/12 · registrada 2026-12-15T08:09
M0138 · metodo · publicacion · Cupo de Buffer liberado: programar en cuanto salen los anteriores
   19/12: con S034 IG/TikTok enviados quedaron 8/10 por canal y entraron S043 y S044 (subir con upload_asset desde la rama publicar y create_post con el id). S045 IG/TikTok queda esperando cupo (sale 19/12 S035).
   fuente: ciclo Producción 19/12 · registrada 2026-12-19T08:05
M0174 · metodo · publicacion · Cambiar el video de un post programado en Buffer
   upload_asset con la URL de publicar fijada al commit (raw.githubusercontent.com/<repo>/<sha_commit>/<ID>.mp4) para evitar caché; comparar tamaño/sha con el GATE PASS; edit_post solo assets con thumbnailOffset 0.
   fuente: ciclo vigilancia 22/12 15:15 · registrada 2026-12-22T15:16
M0179 · metodo · publicacion · Buffer: primero upload_asset, después create_post con id
   El conector de Buffer ya no acepta assets por url: subir con upload_asset (url del release p-<ID>) y usar assets [{video:{id, metadata:{thumbnailOffset:0}}}]. El mismo id sirve para IG y TikTok. El video queda guardado en Buffer.
   fuente: ciclo Producción 23/12 · registrada 2026-12-23T08:31
M0180 · metodo · publicacion · Windsor: revisar miniatura y etiquetas del Short diario
   La subida de S029 por Windsor (C002) no dejó registradas miniatura ni etiquetas; el ciclo de las 13:30 las puso con update_video_thumbnail (S029_mini.jpg del release) y update_video_details tags. Revisar ambos en cada Short de Windsor.
   fuente: ciclo Publicación 23/12 15:15 · registrada 2026-12-23T15:16
M0188 · metodo · publicacion · Shorts subidos por Windsor: miniatura y etiquetas al salir
   La subida por Windsor (C002) no deja miniatura ni etiquetas puestas: al salir (12:30) el ciclo de vigilancia controla data/posts/<ID>__youtube.json y, si faltan, las pone con Composio o, con quotaExceeded, Windsor update_video_thumbnail/update_video_details (cuenta 133864). 24/12: S044 y etiquetas faltantes de S034.
   fuente: ciclo vigilancia 24/12 · registrada 2026-12-24T15:18
M0242 · metodo · publicacion · URL de un post enviado: get_post, no list_posts
   list_posts no trae externalLink; para registrar la url de IG/TikTok publicados hay que pedir get_post de cada uno. Los Shorts subidos por Composio aparecen en el canal de YouTube de Buffer como via network al salir.
   fuente: ciclo Vigilancia 30/12 tarde · registrada 2026-12-30T15:17

## Archivo (reemplazadas, archivadas, vencidas)
- M0029 [reemplazada → M0166] Límite diario de YouTube en Buffer
- M0105 [reemplazada → M0109] YouTube: máx. 1 Short por día al programar
- M0109 [reemplazada] YouTube: 1 subida por día a la noche, ≥22 h entre subidas
