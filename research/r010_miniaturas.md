# r010 · Estándar profesional de miniaturas y portadas (10/12/2026)

Origen: correo de Felipe del 10/12/2026 (18:00 ART). Es un cambio por orden del dueño, no por datos de CTR (todavía no hay ≥ 5 largos comparables con datos de impresiones).

## Qué estaba mal
- La miniatura y la portada reutilizaban el diseño del gancho (`Miniatura = Gancho`): siempre la misma plantilla (texto a la izquierda, stickman "sorpresa" a la derecha, ícono en la esquina, "¿?" flotante e íconos de relleno).
- Revisión de los meta del 10/12: 22 de las 30 piezas (L001–L007, S001–S023) usan `pose: "sorpresa"`; S020 ("Nacen grises") copia el texto del título; casi todas suman 1–2 íconos secundarios. Eso rompe las reglas 1 (una sola idea) y "sin plantilla".

## Qué cambia (desde el 10/12, todas las piezas nuevas)
1. **Componente nuevo** `render/src/Miniatura.jsx` (portada 9:16 y miniatura 16:9): un protagonista enorme con halo y contorno blanco, fondo liso de color fuerte con rayos suaves y viñeta, 2–3 palabras gigantes con contorno grueso y una palabra de acento. Seis composiciones (heroe, personaje, numero, versus, flecha, zoom) × diez paletas por temática × lado izquierdo/derecho. Muestras: `r010_muestras_16x9.jpg`, `r010_muestras_9x16.jpg`.
2. **Control automático** `pipeline/miniatura_check.py`:
   - `meta`: exige `idea` (la idea más llamativa del video, elegida tras leer el guion), 1–4 palabras (ideal 2–3), que el texto no copie el título, un protagonista que exista en la biblioteca, composición/paleta válidas y que el diseño no repita el de ninguna de las 3 piezas anteriores del mismo tipo.
   - `imagen`: reduce la miniatura a 168 px de ancho (búsqueda y "relacionados" de YouTube en el celular) y mide contraste (≥ 0,12), densidad de bordes (fondo simple, aviso > 0,16) y alto de letra (≥ 6 px; ideal ≥ 8). Dibuja una maqueta de celular (`out/<ID>_mini_movil.jpg`, también en el release `p-<ID>` y en el pedido como `vista_movil`). Ejemplo: `r010_vista_movil.jpg`.
3. **GATE R13** pasa de "confirmar" a automático: sin estas reglas no hay GATE PASS (`pipeline/rules.json` v7, cambio por orden del dueño).
4. Flujo del Guionista/Director antes de escribir `meta.miniatura` (los 6 pasos de Felipe): leer el guion completo → idea más llamativa → un concepto visual → texto corto con curiosidad → componer con las 3 reglas → revisar la vista en celular antes de programar. Detalle en `pipeline/SCHEMA.md` ("Miniaturas y portadas").

## Calibración
Ocho diseños de prueba (todas las composiciones, 16:9 y 9:16, temas flat/stickman/noche): contraste 0,186–0,297, bordes 0,060–0,134, letra 9,5–23,5 px a 168 px. Todos aprueban. Los umbrales quedan holgados a propósito; se ajustan cuando haya datos de CTR.

## Cómo se medirá
Windsor (`youtube`) da impresiones y CTR por video cuando hay datos. El Analista compara el CTR de los largos con el estándar nuevo (desde la primera pieza producida después del 10/12) contra L001–L007, y por composición, cuando haya ≥ 5 largos comparables o ≥ 14 días. No se cambia el estándar por un solo video.

## Límites
- Las piezas ya producidas (hasta L007/S023) mantienen su portada: rehacerlas exigiría volver a renderizar y reprogramar videos ya listos; no se toca sin orden.
- Fotografías: no se usan fotos de terceros (derechos de autor, regla 7). Se trabaja con ilustraciones propias y fondos 3D de Blender.
