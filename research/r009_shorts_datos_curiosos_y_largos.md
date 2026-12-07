# r009 · Shorts de datos curiosos, largos sin huecos e ilustraciones temáticas (07/12/2026)

Origen: dos correos de Felipe del 07/12 (01:03 y 03:12, hora de Argentina). Es un cambio por orden del dueño, no por datos de rendimiento (todavía no hay ≥ 5 publicaciones comparables por tipo).

## Qué cambia
1. **Largos primero.** Hasta el 07/12 hubo 4 largos producidos (L001 02/12, L002 04/12, L003 07/12, L004 09/12) frente a 15 cortos: el hueco del viernes 11/12 seguía sin guion. Desde hoy el ciclo de Producción escribe primero los largos de los próximos 7 días (lunes, miércoles y viernes 18:00, pedido ≥ 48 h antes). Hecho hoy: L005 (11/12, pedido P015); cargados los huecos del 14/12 y 16/12.
2. **Shorts = serie de datos curiosos** de cualquier tema (H sigue en ~1 de cada 5). Los tráilers de largos dejan de ser obligatorios (máx. 1 por día, mismo tema, después del estreno).
3. **Sin remisión falsa al largo.** Un Short sin `largo_relacionado` no dice "historia completa / video completo en YouTube / en el canal". Regla R15 del GATE (automática). Revisión del 07/12: ninguno de los Shorts ya producidos sin largo relacionado (S004, S005, S009, S010, S013, S014) lo dice; los que lo dicen (S001–S003, S006, S008, S011, S012, S015) son tráilers del mismo tema.
4. **Ilustraciones y stickers temáticos** en todos los videos nuevos (`render/src/Ilustraciones.jsx`, `pipeline/ilustraciones.py`, detalle en `pipeline/SCHEMA.md`). Probado con fotogramas reales de L003, L004, S013, S014 y L005 (sin superposición con tarjetas, globos ni subtítulos tras ajustar posiciones).
5. **Corregir sin esperar.** Todo ciclo que encuentra un error (gancho, dato, retención, pedido, calendario, texto cortado) lo arregla en ese ciclo dentro de las reglas y lo cuenta en el informe.

## Cómo se medirá
El Analista compara, cuando haya ≥ 5 piezas por grupo o ≥ 14 días: retención y vistas de Shorts de datos curiosos vs. tráilers, y de piezas con stickers vs. sin stickers (L001–L004 y S001–S015 no los tienen).
