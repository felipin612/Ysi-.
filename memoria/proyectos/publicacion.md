<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · publicacion

## preferencia
M0028 · preferencia · publicacion · Ritmo de cortos
   2 cortos por día: YouTube Shorts + Reels 12:30 y 19:30; TikTok 13:00 y 21:00. Jarvis programa todo él mismo en Buffer.
   fuente: aprobado 02/12 + recordatorio 06/12 · registrada 2026-12-10T18:54

## conocimiento
M0029 · conocimiento · publicacion · Límite diario de YouTube en Buffer
   Buffer rechaza el 3.er post de YouTube del día. En días de largo, el corto de las 19:30 va por Windsor upload_video (private + publish_at) y su post de Buffer pasa a borrador.
   fuente: CLAUDE.md 09/12 (S015) · registrada 2026-12-10T18:54
M0052 · conocimiento · publicacion [HIPÓTESIS] · Buffer create_post acepta video por URL
   assets: [{video: {url: <raw publicar>, metadata: {thumbnailOffset: 0}}}] funciona sin upload_asset (7 posts creados 12/12).
   fuente: ciclo Vigilancia 12/12 tarde · registrada 2026-12-12T15:18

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

## metodo
M0097 · metodo · publicacion · Cupo Buffer 15/12: S035 YouTube pendiente
   Con 10 programados por canal, S035 YouTube (19/12 19:30) se programa recién cuando sale S026 (15/12 13:00). 20/12 12:30 de YouTube lo ocupa S024: S036 debe ir a otro horario o por Windsor tras contar las subidas de 24 h.
   fuente: ciclo Producción 15/12 · registrada 2026-12-15T08:09
M0105 · metodo · publicacion [HIPÓTESIS] · YouTube: máx. 1 Short por día al programar
   Tras 3 rechazos 'daily posting limit' (S018, S024, S026), se programa como máximo 1 Short de YouTube por día; IG y TikTok siguen 2/día. El backlog de YouTube se reparte en días libres (16/12: S035 YT al 23/12 12:30).
   fuente: ciclo Producción 16/12 · registrada 2026-12-16T08:01

