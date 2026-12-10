# Memoria persistente de Jarvis

Orden de Felipe, correo del 10/12/2026 (18:00 ART): que Jarvis recuerde instrucciones, preferencias, decisiones, errores y métodos entre sesiones y los aplique solo.

## Cómo funcionaba antes (análisis)
Cada tarea programada (Correo, Producción, Vigilancia, Informe) arranca en una máquina nueva de la nube, sin recuerdos: clona este repo y lee `CLAUDE.md`. Esa era toda la "memoria": un archivo único que crece con cada orden (más de 60 líneas largas de órdenes mezcladas, algunas reemplazadas por otras), sin fuentes por regla, sin errores aprendidos ni búsqueda.

## Arquitectura elegida (y por qué)
| Opción | Decisión | Motivo |
|---|---|---|
| Archivos Markdown | **Sí, como vistas** | Se leen rápido y Felipe los ve en GitHub. |
| Base de datos | **Sí, en un archivo JSONL** (`registro.jsonl`) | Estructurada, sin servidor, versionada por git, costo cero. |
| Base vectorial / búsqueda semántica con embeddings | **No** | Con cientos de entradas no hace falta; exige un modelo o una API (costo, peso o claves) y resultados menos explicables. La búsqueda por palabras con normalización (acentos, plurales, prefijos) + proyectos alcanza. Se revisa si pasamos de ~2.000 entradas. |
| Indexación automática | **Sí** | `pipeline/memoria.py indice` regenera índice y vistas; `build_index.py` lo corre en cada ciclo. |
| Corto / mediano / largo plazo | **Sí** | Corto = la sesión en curso; mediano = entradas `puntual` o con `vence`, e `hipotesis` sin confirmar; largo = `regla`, `preferencia`, `correccion`, `conocimiento`, `metodo`, `decision`, `error`. Además siguen `data/events`, `data/history` y `data/reports` como bitácora del día a día. |

Persistencia real: todo vive en git (`felipin612/Ysi-.`). Cerrar la sesión, reiniciar la máquina o abrir una conversación nueva no borra nada: cada ciclo clona el repo y la memoria vuelve entera. Probado el 10/12 con un clon nuevo (ver "Pruebas").

## Archivos
- `registro.jsonl` · **fuente de verdad**. Una línea por entrada o cambio; nunca se borran líneas (regla 4). La última versión de cada `id` es la vigente.
- `INDICE.md` · lo que todo ciclo lee primero: una línea por regla/corrección/preferencia vigente, por proyecto. Generado.
- `proyectos/<proyecto>.md` · contexto completo de cada proyecto, sin mezclar (youtube, miniaturas, guiones, voces, edicion, tiktok, instagram, publicacion, estadisticas, automatizaciones, diseno, correo, jarvis, productora). Generado.
- `errores.md` · errores y correcciones: qué se intentaba, qué falló, por qué, cómo se arregló y qué hacer distinto. Generado.
- `../data/memoria.json` · copia para el panel (`docs/memoria.html`).

## Cada entrada
`id` (M0001…), `tipo`, `proyecto`, `titulo`, `contenido`, **`fuente`** (correo y hora, ciclo o archivo de donde salió), **`registrado`** (fecha y hora ART), `estado` (vigente · reemplazada · archivada · olvidada), `confirmada` (false = hipótesis), `veces` (cuántas veces se pidió), `usos`, `clave` opcional (tema único, p. ej. `voz.narrador`), `reemplaza` / `reemplazada_por`, `vence` opcional.

Tipos (punto 2 del pedido): **regla** (siempre) · **preferencia** (recurrente, tareas parecidas) · **puntual** (una sola tarea; no se aplica a otras) · **correccion** (algo hecho mal que no se repite) · **conocimiento** (aprendido en un proyecto) · **decision** · **error** (experiencia con causa y solución) · **metodo** (lo que funcionó y se reutiliza).

## Reglas automáticas
1. **Pedido repetido:** si llega algo que ya está (misma clave o texto muy parecido en el mismo proyecto) no se duplica: se suma la fuente y el conteo. Una instrucción `puntual` pedida 2 veces pasa sola a `preferencia`.
2. **Actualización:** una entrada con la misma `clave` y contenido distinto reemplaza a la anterior (la más reciente manda); la vieja queda en el archivo como `reemplazada`, con enlace a la nueva.
3. **Contradicción dudosa:** si se parece a otra pero no tiene clave, avisa "posible contradicción" y no reemplaza: se decide o se le pregunta a Felipe.
4. **Credenciales:** cualquier texto con aspecto de contraseña, token o clave se rechaza.
5. **Hipótesis:** lo no confirmado se guarda con `--hipotesis` y se muestra aparte; nunca se toma una decisión importante solo con eso.
6. **Proactiva pero con criterio:** se guardan instrucciones, configuraciones, decisiones, errores y métodos que van a servir de nuevo; no cada comentario casual.

## Uso en cada ciclo (lo exige CLAUDE.md)
1. **Antes de la tarea:** `python pipeline/memoria.py contexto "<qué voy a hacer>"` → detecta el proyecto, trae reglas/correcciones/preferencias vigentes de ese proyecto (+ productora y jarvis), lo más parecido y los errores anteriores. Se aplica sin volver a preguntarle a Felipe.
2. **Durante:** `buscar "<texto>"` para dudas puntuales; `usar <id>` cuando una entrada se aplicó.
3. **Después:** `agregar` cada instrucción nueva de Felipe (tipo, proyecto, fuente = correo con fecha y hora), cada decisión y método que funcionó; `error` cada falla con causa y solución; `estado <id> archivada|reemplazada` lo obsoleto; `indice`.

## Cómo la consulta y la administra Felipe
- Panel: https://raw.githack.com/felipin612/Ysi-./main/docs/memoria.html (buscador por texto, proyecto y tipo; muestra fuente y fecha de cada recuerdo).
- Por correo, en lenguaje normal: "Jarvis, ¿qué recordás de las voces?", "olvidá X", "esto ya no va", "esto es solo para hoy". El ciclo de Correo lo hace con `buscar`, `estado … olvidada|archivada` o `agregar --tipo puntual`.
- En GitHub: `memoria/INDICE.md` y `memoria/proyectos/`.

## Pruebas
- `python pipeline/memoria.py prueba` · prueba de punta a punta en una copia temporal (repetidos, reemplazo por clave, puntual → preferencia, rechazo de credenciales, recuperación por contexto, errores, archivado, índice).
- `python pipeline/memoria.py verificar` · sin credenciales, sin duplicados vigentes, sin referencias rotas.
- Persistencia: clon nuevo del repo en una carpeta vacía + `contexto` → recupera lo guardado (hecho el 10/12, resultado en `research/r011_memoria_jarvis.md`).
