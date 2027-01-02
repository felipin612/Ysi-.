<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · youtube

## regla
M0013 · regla · youtube · Duración de los largos
   Largos 10:00–14:59 (600–899 s). Explicativos (tipo_largo explicativo) 13:00–20:00, máximo 1 por semana en lugar de uno de los 3 largos.
   fuente: correos 03/12 y 04/12 00:55 · registrada 2026-12-10T18:54
M0250 · regla · youtube · Largos: 2 por semana, explicativos, máximo 10:00 sin excepciones
   Lunes y jueves 18:00, solo explicativos/informativos, 6:00-10:00 (R02 360-600 s), gancho desde el segundo 1, sin relleno. Reemplaza 10:00-14:59 y explicativos 13:00-20:00. L010 (684 s) se rehace <= 600 s.
   fuente: correo 01/01 00:44 UTC (31/12 21:44 ART) · registrada 2026-12-31T22:02

## correccion
M0055 · correccion · youtube · R15: leyendas de cortos de datos con 'video completo en YouTube' sin largo del mismo tema
   Instagram y TikTok tienen cortos de datos (delfines 08-09/12, tiburón 11-12/12) con 'Video completo en YouTube' sin largo publicado del mismo tema. Se detectó en la revisión de estadísticas del 12/12. Corrección: revisar la leyenda antes de programar cada corto (R15).
   fuente: estadísticas 12/12 19:20 ART · registrada 2026-12-12T19:27
M0132 · correccion · youtube · L007 con error de límite diario en Buffer
   Buffer muestra L007 (21/12 20:00) como scheduled con el error de límite diario todavía en el post. Revisar antes de la producción del 19/12.
   fuente: Buffer get_post 18/12 19:40 ART · registrada 2026-12-18T19:29

## conocimiento
M0046 · conocimiento · youtube · Buffer: máximo 2 posts de YouTube programados por día
   edit_post rechaza un 3.er post de YouTube en el mismo día: 'maximum number of posts YouTube allows in a day (2)'
   fuente: ciclo Vigilancia 11/12 tarde · registrada 2026-12-11T15:19
M0067 · conocimiento · youtube [HIPÓTESIS] · Buffer muestra las subidas de Windsor como posts enviados
   list_posts del canal de YouTube trae como 'sent' (assets.source = ID del video) los videos subidos por Windsor (S018 Qp1pZVqwY7c apareció a su hora de publish_at): sirve para confirmar que salieron.
   fuente: ciclo Vigilancia 13/12 tarde · registrada 2026-12-13T15:18
M0069 · conocimiento · youtube [HIPÓTESIS] · isAiGenerated de YouTube en Buffer tras el envío
   Los posts de YouTube programados muestran isAiGenerated:true, pero una vez enviados get_post devuelve isAiGenerated:false y notifySubscribers:false (S021, S022). No se sabe si YouTube recibió la marca: comprobar en YouTube Studio o con Windsor antes de sacar conclusiones.
   fuente: ciclo Vigilancia 13/12 tarde · registrada 2026-12-13T15:18
M0090 · conocimiento · youtube [HIPÓTESIS] · YouTube rechazó un Short con solo 2 subidas en las 24 h previas
   14/12 12:30 ART S024 rechazado ('daily posting limit') con S022 (13/12 13:03) y S023 (13/12 19:30) en las 24 h previas. El 12/12 S021 salió con 2 previas. El límite real puede ser 2 subidas por 24 h en algunos casos: evitar 3 subidas en 24 h (largo + 2 Shorts) y dejar margen.
   fuente: ciclo Vigilancia 14/12 tarde · registrada 2026-12-14T15:17
M0155 · conocimiento · youtube · Categoría E rinde menos en YouTube (20/12)
   YouTube, Shorts: categoría E 580 vistas medianas-promedio contra 1.062 del resto (-45 %; n=6 contra 18). Conclusión con muestra mínima; no se cambia la estrategia sola, se revisa en el próximo análisis.
   fuente: estadísticas 20/12 19:30 ART · registrada 2026-12-20T19:28
M0156 · conocimiento · youtube [HIPÓTESIS] · Pistas de gancho en Shorts de YouTube (20/12, n<=3)
   Pistas, no reglas: gancho con pregunta 56 % visto medio contra 45 % (n=3 vs 21); promesa y giro más vistas (n=2); cifra retiene menos (n=2).
   fuente: estadísticas 20/12 19:30 ART · registrada 2026-12-20T19:28

## error
M0045 · error · youtube · Límite de YouTube: ventana móvil de 24 h cuenta subidas de Windsor
   qué: Short S018 en YouTube 11/12 12:30
   falló: Buffer: daily posting limit, aunque era el primer post del día
   causa: 3+ subidas en las 24 h previas: S016 15:32, S015 Windsor 19:00, S017 22:31 del 10/12 y la subida privada de S019 por Windsor 07:53 del 11/12
   solución: Post a borrador; S018 por Windsor el 12/12; S022 a 13:00; regla en CLAUDE.md
   la próxima: Contar subidas de YouTube (incluida la hora de SUBIDA por Windsor) en las 24 h previas a cada horario: máx. 2 previas. Subida Windsor de días de largo después de 19:45 ART; Short del día siguiente a un largo a las 13:00. Buffer además limita a 2 posts de YouTube programados por día
   fuente: ciclo Vigilancia 11/12 tarde · registrada 2026-12-11T15:19
M0091 · error · youtube · daily posting limit
   qué: Short S024 a YouTube por Buffer 14/12 12:30
   falló: daily posting limit
   causa: Límite de subidas de YouTube en ventana de 24 h (2 previas: S022 y S023)
   solución: Reprogramado una vez al 20/12 12:30 ART (hueco libre antes del solsticio); IG y TikTok salieron bien
   la próxima: En el calendario de YouTube no encadenar 3 subidas en 24 h; el día después de un largo con corto por Windsor, el Short de la mañana corre riesgo
   fuente: ciclo Vigilancia 14/12 tarde · registrada 2026-12-14T15:17

## metodo
M0042 · metodo · youtube · Descripción de YouTube ≤ 5000 bytes
   Las descripciones de largos con 25+ fuentes pasan los 5000 bytes (límite de YouTube/Windsor). Fuentes con nombre corto + URL; sin lista de capítulos sin tiempos. Medir len(desc.encode()).
   fuente: ciclo Producción 11/12 · registrada 2026-12-11T08:09
M0050 · metodo · youtube · Subida por Windsor después de 24 h de la anterior
   S018 se subió por Windsor el 12/12 07:55 ART, apenas pasadas 24 h de la subida de S019 (11/12 07:53), para no sumar una 4.ª subida en la ventana móvil. Video Qp1pZVqwY7c, publish_at 12/12 16:00 ART.
   fuente: ciclo Producción 12/12 · registrada 2026-12-12T08:00
M0051 · metodo · youtube · ID de video de YouTube desde Buffer
   get_post de un post enviado trae externalLink (https://www.youtube.com/watch?v=ID o /shorts/ID): sirve para registrar video_id sin esperar a Windsor (su caché de get_data tarda en mostrar videos nuevos; el campo es 'video', no 'video_id').
   fuente: ciclo Vigilancia 12/12 tarde · registrada 2026-12-12T15:18
M0151 · metodo · youtube · Miniatura y etiquetas a Shorts publicados a mano
   Cuando Felipe publica un Short a mano desde Buffer, el externalLink del post da el video_id; Composio YOUTUBE_UPDATE_THUMBNAIL (<ID>_mini.jpg de publicar) + YOUTUBE_UPDATE_VIDEO con tags funcionó a las 08:00 ART (cupo renovado). S024 = 6Ze-RyVKxdA.
   fuente: ciclo Producción 20/12 · registrada 2026-12-20T08:12
M0161 · metodo · youtube · Shorts publicados a mano en lote: reprogramar los rechazados
   Si Felipe publica a mano varios Shorts de YouTube juntos desde Buffer, los que pasan el límite diario quedan en error: se reprograman (edit_post customScheduled) a su horario original del registro, una sola vez. Con Composio en quotaExceeded (15 ART), Windsor update_video_thumbnail/update_video_details funcionó.
   fuente: ciclo Publicación 21/12 15:15 · registrada 2026-12-21T15:17
M0236 · metodo · youtube · Composio: los datos y 4 subidas entran en el cupo si se hacen temprano
   30/12 ~08:00 ART: datos() y 4 Shorts (S053, S063, S065, S048) sin quotaExceeded. subir() compara el sha: usar el del ÚLTIMO PASS de data/qc/<ID>.json; S053 tenía dos PASS y con el primero frenó, como debe.
   fuente: ciclo Producción 30/12 · registrada 2026-12-30T08:48
M0254 · metodo · youtube · Composio YouTube: subir antes de las 08:00
   A las 07:55 ART entraron datos, 2 cambios de hora y 2 subidas; a las 09:35 el cupo diario de subidas (compartido) estaba agotado. Las subidas van primero, el largo antes que los Shorts.
   fuente: ciclo Producción 01/01/2027 · registrada 2027-01-01T09:36
M0259 · metodo · youtube · Composio con cupo justo: repetir el PUT status cada 8 s
   02/01 07:53: las 2 subidas entraron a la primera; programar L010 necesitó 9 repeticiones y S056 3. Las lecturas también entran con reintentos (hasta 14, cada 4 s). Windsor update_video_thumbnail usa image_url.
   fuente: ciclo Producción 02/01/2027 · registrada 2027-01-02T08:23

## Archivo (reemplazadas, archivadas, vencidas)
- M0012 [reemplazada → M0081] 3 largos por semana con 48 h de anticipación
- M0068 [reemplazada → M0069] isAiGenerated de YouTube en Buffer: revisar al crear
