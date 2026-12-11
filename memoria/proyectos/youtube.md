<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · youtube

## regla
M0012 · regla · youtube · 3 largos por semana con 48 h de anticipación
   Largos lunes, miércoles y viernes 18:00. El ciclo de Producción deja los pedidos de los largos de los próximos 7 días con 48 h de anticipación, antes que cualquier corto. Un hueco de largo en data/calendar.json es un error a corregir ese ciclo.
   fuente: correo 07/12 03:12 · registrada 2026-12-10T18:54
M0013 · regla · youtube · Duración de los largos
   Largos 10:00–14:59 (600–899 s). Explicativos (tipo_largo explicativo) 13:00–20:00, máximo 1 por semana en lugar de uno de los 3 largos.
   fuente: correos 03/12 y 04/12 00:55 · registrada 2026-12-10T18:54

## metodo
M0042 · metodo · youtube · Descripción de YouTube ≤ 5000 bytes
   Las descripciones de largos con 25+ fuentes pasan los 5000 bytes (límite de YouTube/Windsor). Fuentes con nombre corto + URL; sin lista de capítulos sin tiempos. Medir len(desc.encode()).
   fuente: ciclo Producción 11/12 · registrada 2026-12-11T08:09

