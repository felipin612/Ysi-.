<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · miniaturas

## regla
M0026 · regla · miniaturas · Estándar obligatorio de miniaturas (3 reglas)
   Una sola idea (meta.miniatura.idea tras leer el guion), 2–3 palabras que complementan el título, un protagonista grande que destaca con contraste fuerte y fondo simple; sin plantilla (composición+paleta+pose varían); revisar la vista en celular. R13 automático + pipeline/miniatura_check.py. Detalle research/r010_miniaturas.md.
   fuente: correo 10/12 18:00 · registrada 2026-12-10T18:54
M0142 · regla · miniaturas · Miniaturas variadas, nada repetitivo (monetización)
   Feed de YouTube repetitivo pone en riesgo la monetización. Cada miniatura con composición distinta de las 2 anteriores (11 composiciones: nuevas titular, centro, reaccion, diagonal, archivo), paleta distinta de la anterior, máx. 2 de 4 con esquema texto a un lado + protagonista al otro; patrón de fondo variable. Todo largo publicado lleva miniatura propia (nunca cuadro automático). L007 al salir: media/miniaturas_yt/L007_mini_v2.jpg.
   fuente: correo 19/12 19:25 · registrada 2026-12-19T19:39
M0217 · regla · miniaturas · Portadas con FORGEGUI
   Portadas 16:9 y 9:16 con FORGEGUI (10.000 créditos); respaldo ElevenLabs/ChatGPT; máximo CTR; los 3 estilos
   fuente: correo 26/12 20:28 · registrada 2026-12-26T20:33
M0251 · regla · miniaturas · Portadas de TODOS los videos con FORGEGUI/ChatGPT
   Shorts y largos, llamativas, ligadas al contenido, max CTR. Créditos ya incluidos en sus suscripciones (C006), nada extra.
   fuente: correo 01/01 00:44 UTC (31/12 21:44 ART) · registrada 2026-12-31T22:02

## preferencia
M0027 · preferencia · miniaturas · Portada = primer cuadro
   produce.py graba la portada como primeros 2 cuadros; en Buffer thumbnailOffset 0. Largos de YouTube reciben <ID>_mini.jpg por la API cuando existan los secretos YT_*.
   fuente: correos 03/12 y 03/12 20:43 · registrada 2026-12-10T18:54

## error
M0039 · error · miniaturas · Miniaturas con plantilla única y texto copiado del título
   qué: Portadas/miniaturas hasta S023/L007
   falló: Todas iguales (Miniatura = Gancho), 22 de 30 con pose sorpresa, S020 copiaba el título
   causa: No había reglas ni control automático de miniatura
   solución: Miniatura.jsx con 6 composiciones y 10 paletas + miniatura_check.py + R13 automático
   la próxima: Escribir miniatura.idea tras leer el guion y pasar 'miniatura_check.py meta' antes de subir el pedido
   fuente: correo 10/12 18:00 · registrada 2026-12-10T18:54
M0144 · error · miniaturas · Largos L003–L006 sin miniatura propia en YouTube
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: correo 19/12 19:25 · registrada 2026-12-19T19:39
M0148 · error · miniaturas · variedad_esquema imposible de cumplir tras 3 clásicas
   qué: miniatura_check.py meta media/S048/meta.json (composición reaccion)
   falló: FAIL variedad_esquema '3 de 4' aunque S048 no era clásica
   causa: S045–S047 (anteriores a la orden del 19/12) ya eran clásicas: cualquier composición fallaba y R13 del GATE habría frenado la pieza
   solución: miniatura_check.py solo falla variedad_esquema si la pieza nueva también es clásica (la regla de Felipe sigue: máx. 2 de 4 cuando se elige)
   la próxima: Una regla de ventana tiene que poder cumplirse eligiendo bien la pieza nueva; si no, es un error del control, no de la pieza
   fuente: ciclo Producción 20/12 · registrada 2026-12-20T08:12
M0209 · error · miniaturas · La cinta cortaba el texto a los lados y el acento blanco no se leía sobre amaril
   qué: Portada 9:16 con composición centro (S057)
   falló: La cinta cortaba el texto a los lados y el acento blanco no se leía sobre amarillo; miniatura_check no lo detecta
   causa: La cinta mide más que el cuadro y el texto no tenía ancho máximo
   solución: Ancho máximo 0,84 W y acento rojo en Miniatura.jsx
   la próxima: Mirar la portada con stills.mjs antes de subir el pedido
   fuente: ciclo Producción 26/12 · registrada 2026-12-26T08:11

## metodo
M0040 · metodo · miniaturas · Probar diseños de miniatura en la nube sin Actions
   cd render && npm ci; CHROME_BIN=<chrome-headless-shell de Playwright> node render.mjs <sb.json> x --still=<png>@0; luego miniatura_check.py imagen. Probado el 10/12 con 8 diseños.
   fuente: ciclo Correo 10/12 (implementación) · registrada 2026-12-10T18:55
M0145 · metodo · miniaturas · Render de miniaturas en la nube sin Actions
   npm ci en render/ + CHROME_BIN=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome node render.mjs <sb> x --still=out.png@1 funciona en la tarea en la nube; las imágenes se suben a main y se usan por raw.githubusercontent.com para Composio/Windsor.
   fuente: correo 19/12 19:25 · registrada 2026-12-19T19:39
M0256 · metodo · miniaturas · Portadas: 2 imágenes por pieza, 9:16 y 16:9
   gpt-image-2.5-sunburst respeta aspect_ratio en model_parameters. Pedir un tercio vacío para el texto (arriba en 9:16, a la izquierda en 16:9). Unos 190 créditos por imagen según el estimado. No hace falta redibujar fondos.
   fuente: ciclo Producción 01/01/2027 · registrada 2027-01-01T09:36
M0260 · metodo · miniaturas · Portada 9:16: si el texto tapa la cara, bajar la imagen
   convert <v>.jpg -virtual-pixel edge -distort SRT '0,0 1 0 0,230' extiende el fondo liso hacia arriba sin pagar otra imagen. Texto de 2 palabras = 2 renglones.
   fuente: ciclo Producción 02/01/2027 · registrada 2027-01-02T08:23

