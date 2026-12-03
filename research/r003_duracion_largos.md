# r003 · Duración de los videos largos (03/12/2026)

**Origen:** orden directa de Felipe por correo (02/12/2026, 23:23 hora Argentina): "los videos LARGOS duren entre 10 minutos y 14:59 minutos".

**Cambio:**
- Antes: largos entre 5 y 20 min (R02), referencia de 8 a 12 min (r001). L001 y L002 duraron unos 5 y 6 min.
- Ahora: largos entre 10:00 y 14:59 (600–899 s). R02 de `pipeline/rules.json` (versión 4) y `pipeline/gate.py` lo controlan.

**Alcance:** rige para todos los largos nuevos, con el estilo nuevo (desde L003). L001 (ya publicado) y L002 (producido, con GATE PASS y programado para el 04/12) no se tocan.

**Cómo se llega sin relleno:**
- 60–90 escenas de ≤ 14 s y ~1.500–2.200 palabras de narración.
- Más contenido real por tema: casos concretos, comparaciones, preguntas abiertas que se responden más adelante, personajes y diálogos.
- Cada cifra nueva sigue necesitando `fuente` y verificación. Si un tema no da para 10 minutos con datos verificados, se elige otro del banco.

**Efecto esperado en producción:** voz y render tardan aproximadamente el doble que antes. El workflow tiene 300 min de límite, que alcanza. Hay que mantener los 2 días de anticipación.

**Seguimiento:** comparar la retención promedio y las vistas de los largos nuevos frente a L001/L002 cuando haya >= 5 largos comparables (regla de mejora continua).
