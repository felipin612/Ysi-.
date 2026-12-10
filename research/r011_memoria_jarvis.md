# r011 · Memoria persistente de Jarvis (10/12/2026)

Origen: correo de Felipe del 10/12/2026 (18:00 ART), segunda parte ("que Jarvis tenga continuidad entre sesiones").

## Análisis de la arquitectura actual
- Cada ciclo (Correo cada hora, Producción 08:00, Vigilancia 13:30, Informe 19:30) es una sesión nueva en la nube, sin recuerdos. Lo único que persiste es el repo; la "memoria" era `CLAUDE.md` (órdenes acumuladas, sin estructura, sin errores aprendidos) más `data/events`, `data/history`, `data/reports` y `research/`.
- Problemas: órdenes viejas mezcladas con las vigentes, sin índice por proyecto, sin registro de errores con causa y solución, sin detección de pedidos repetidos y sin forma simple de consultarlo.

## Alternativas evaluadas
| Alternativa | Veredicto |
|---|---|
| Markdown | Sí, como vistas generadas (INDICE, por proyecto, errores): baratas de leer. |
| Base de datos | JSONL en git: estructurada, versionada, sin servidor, costo cero. SQLite descartado: binario, sin diffs legibles en GitHub. |
| Base vectorial / embeddings | Descartada por ahora: exige modelo o API (peso, costo o claves en el repo); con < 2.000 entradas la búsqueda por palabras normalizadas + proyecto encuentra lo mismo con menos tokens y de forma explicable. |
| Memoria de Claude (claude.ai) | No sirve de base: es personal de la cuenta, no la leen los workflows de GitHub ni queda auditada en el repo. |
| Corto / mediano / largo plazo | Corto = la sesión; mediano = `puntual`, `vence`, `hipotesis`; largo = reglas, preferencias, correcciones, conocimientos, métodos, decisiones y errores. |

## Lo implementado
- `pipeline/memoria.py` (sin dependencias): `contexto`, `buscar`, `ver`, `agregar`, `error`, `usar`, `estado`, `confirmar`, `indice`, `verificar`, `prueba`.
- `memoria/registro.jsonl` (fuente), `memoria/INDICE.md`, `memoria/proyectos/*.md`, `memoria/errores.md`, `data/memoria.json`, página `docs/memoria.html`.
- Carga inicial: 39 recuerdos (reglas que nunca se rompen, órdenes vigentes de Felipe del 02/12 al 10/12 con su correo de origen, decisiones y 6 errores con causa, solución y lección).
- Integración: sección "Memoria de Jarvis" en `CLAUDE.md` (todos los ciclos la leen); `build_index.py` regenera el índice en cada ciclo.

## Pruebas (10/12)
- `memoria.py prueba`: 8 de 8 OK (pedido repetido sin duplicar, reemplazo por clave, puntual → preferencia, rechazo de credenciales, recuperación por contexto sin traer lo reemplazado, error parecido, archivado, índice).
- `memoria.py verificar`: OK.
- Persistencia tras "reinicio": clon nuevo del repo desde GitHub en una carpeta vacía y `contexto "grabar la voz de un video nuevo"` → devuelve el narrador Nahuel, las voces prohibidas, la limpieza obligatoria y el error del zumbido de 12 kHz (resultado en el informe del correo del 10/12).

## Límites honestos
- La memoria se aplica porque `CLAUDE.md` obliga a consultarla; si un ciclo no corre `contexto`, igual tiene las reglas de `CLAUDE.md`. No hay "memoria" dentro del modelo: es memoria externa versionada.
- La búsqueda es por palabras (con acentos, plurales y prefijos), no por significado. Si crece mucho o falla en encontrar cosas, se evalúa sumar embeddings locales gratis.
- La detección de contradicciones es automática solo con la misma `clave`; sin clave, avisa y se decide (o se pregunta a Felipe).
