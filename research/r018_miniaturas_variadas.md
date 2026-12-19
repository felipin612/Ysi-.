# r018 · Miniaturas variadas (correo de Felipe 19/12 19:25 ART "MINIATURAS")

## Qué vio Felipe
Captura de la pestaña Videos del canal: de 5 largos, 4 (L003–L006) mostraban un cuadro del video elegido por YouTube
(stickman en la misma ciudad, subtítulo abajo). Solo L008 tenía miniatura propia. El feed se veía igual en todos.
Felipe pide variedad real porque YouTube revisa la "originalidad" de los canales para el Programa de Socios
(contenido repetitivo/producido en masa no se monetiza) y para evitar sanciones.

## Causa
1. Los largos L003–L006 salieron cuando todavía no había vía para subir miniaturas (secretos YT_* nunca cargados);
   Composio/Windsor recién se usan desde el 18–19/12 y no se repasaron los largos viejos.
2. El diseño de `Miniatura.jsx` tenía 6 composiciones, pero 5 usan el mismo esquema: texto a un lado, protagonista al otro.

## Cambios (19/12)
- 5 composiciones nuevas: `titular`, `centro`, `reaccion`, `diagonal`, `archivo` (detalle en el encabezado de `render/src/Miniatura.jsx`).
- Fondo con `patron` variable (rayos, puntos, cuadrícula, ondas, liso; `papel` en archivo), por semilla si no se fija.
- `miniatura_check.py`: FAIL si la composición repite una de las 2 anteriores, si la paleta repite la anterior o si más de
  2 de cada 4 usan el esquema clásico.
- Miniaturas nuevas en YouTube: L003 reaccion/espacio/puntos, L004 archivo/historia, L005 titular/sol/ondas,
  L006 centro/misterio/cuadrícula (Composio L005–L006; Windsor L003–L004 por cupo de Composio). L007 diagonal/alerta al salir.

## Qué mide el Analista
CTR de impresiones de L003–L006 antes y después del 19/12 (Windsor, cuando haya ≥ 14 días o ≥ 5 piezas con el sistema nuevo).
