<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · miniaturas

## regla
M0026 · regla · miniaturas · Estándar obligatorio de miniaturas (3 reglas)
   Una sola idea (meta.miniatura.idea tras leer el guion), 2–3 palabras que complementan el título, un protagonista grande que destaca con contraste fuerte y fondo simple; sin plantilla (composición+paleta+pose varían); revisar la vista en celular. R13 automático + pipeline/miniatura_check.py. Detalle research/r010_miniaturas.md.
   fuente: correo 10/12 18:00 · registrada 2026-12-10T18:54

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

## metodo
M0040 · metodo · miniaturas · Probar diseños de miniatura en la nube sin Actions
   cd render && npm ci; CHROME_BIN=<chrome-headless-shell de Playwright> node render.mjs <sb.json> x --still=<png>@0; luego miniatura_check.py imagen. Probado el 10/12 con 8 diseños.
   fuente: ciclo Correo 10/12 (implementación) · registrada 2026-12-10T18:55

