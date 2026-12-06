# Formato de guion (storyboard) y meta

## Estilo obligatorio (orden de Felipe, 03/12/2026)
- **Flat motion / vector plano / stickman a color.** Temas: `flat` (día), `stickman` (pastel cálido), `noche` (azul profundo). Rotar (R03).
- **Nada vacío ni plano:** cada escena tiene un escenario ilustrado (`escenario`), y al menos 1 de cada 2 escenas tiene personaje (`pose`, `objeto`) o íconos (`iconos`). Sin relleno innecesario: máximo 3 íconos por escena.
- **Gancho de 5 segundos:** la escena 1 es `gancho` (≤ 5,5 s, ≤ 14 palabras): pregunta o dato imposible de ignorar + personaje reaccionando + 1–3 íconos. Además, `meta.miniatura` es OBLIGATORIO: `produce.py` dibuja con él la PORTADA en el formato del video y la pone como primeros 2 cuadros (orden de Felipe 03/12, `research/r004_portadas.md`). Portada = 2–4 palabras enormes con *acento*, etiqueta (año/lugar/cifra), personaje con emoción clara e ícono grande; que se entienda en un vistazo en el feed.
- **Duración de los largos (orden de Felipe, 03/12/2026):** entre 10:00 y 14:59 (600–899 s; R02 lo controla). Con escenas de ≤ 14 s hacen falta unas 60–90 escenas y ~1.500–2.200 palabras de narración. Llegar con contenido real (más casos, ejemplos, preguntas y escenarios), nunca con relleno ni escenas estiradas. Si un tema no da para 10 minutos con datos verificados, se elige otro o se combinan dos ángulos del mismo tema.
- **Videos explicativos (orden de Felipe, 04/12/2026):** además de los largos de 10:00–14:59, hay videos explicativos de un tema a elección (economía, estudio, Argentina, etc.) de **13:00 en adelante**, tope **20:00** (R02, `"tipo_largo": "explicativo"` en el storyboard). Más interesantes, atractivos y detallados cuanto mejor: capítulos con subtítulo en pantalla, ejemplos concretos, una pregunta abierta por capítulo, varias fuentes por capítulo. Entran en lugar de uno de los 3 largos de la semana (máximo 1 por semana). Si el video pasa de 15:00, YouTube permite subirlo (Felipe ya tiene la elegibilidad). Producción: ~12 s de máquina por segundo de video, por eso el tope de 20:00 (300 min de Actions).
- **Voces (orden de Felipe, 05/12/2026 15:12):** el narrador es NAHUEL (argentino, `el_nahuel`). Voces secundarias aprobadas: `el_juanchi`, `el_santo`, `el_carlos`, `el_juanma` (hombres) y `el_mirta`, `el_milagros` (mujeres; con ellas SÍ se pueden escribir personajes femeninos con voz propia). También `charon`, `clon_a`, `hombre` y perfiles `gemini_*`. `grave`, `aguda` y `mujer` siguen prohibidas; perfiles `en_prueba`/`sin_uso` (arg_*, el_claudio, el_reynaldo) no se usan: `tts.py` los cambia por el narrador.
- **Categoría H · Datos argentinos (04/12/2026):** comidas, asados, parrillas, economía, historia, etc. Se mezcla con las otras (aprox. 1 de cada 5 piezas). Misma regla de datos: cifra = fuente verificada.

## Gancho y retención (orden de Felipe, 04/12/2026: "explotar al máximo el gancho")
Felipe vio en YouTube, Instagram y TikTok que la mayoría se va sin terminar el video. El gancho (primeros 3–5 s) decide todo; la retención se sostiene con la estructura:
1. **Tres ganchos por pieza.** El Guionista escribe 3 alternativas de gancho y elige la mejor; las deja en `meta.gancho = {"elegido": "...", "alternativas": ["...", "..."], "tipo": "..."}`. Tipos que se rotan: dato imposible ("Un hombre estuvo 11 días sin dormir"), pregunta directa ("¿Y si mañana…?"), promesa con giro ("Lo que pasó después te va a dejar mudo"), contradicción ("Todos creen X; es falso"), cifra enorme en pantalla.
2. **Cero introducción.** Nada de saludo, logo ni "hoy vamos a ver": el segundo 0 ya es el dato, la pregunta o la imagen más fuerte. La primera frase de narración dice algo que el espectador no pueda ignorar.
3. **Bucle abierto en los primeros 5 s:** se plantea algo que solo se resuelve al final ("al terminar te cuento por qué…") y se cumple.
4. **Interrupción de patrón:** en Shorts, algo cambia (escena, zoom, personaje, ícono, sonido) como máximo cada 3–4 s. En largos, cada 8–10 s con micro-cambios y cada 60–90 s un "re-gancho" (nueva pregunta o giro: "pero eso no es lo peor…").
5. **Nunca resolver todo antes del final:** el dato más fuerte va después de la mitad.
6. **Cierre en bucle:** el último cuadro/frase conecta con el primero para que el video se repita solo.
7. **Gancho visual:** primer cuadro completo (portada), personaje con emoción clara, texto ≤ 4–5 palabras enormes, 1 ícono grande; el gancho se mueve desde el cuadro 1 (zoom lento, golpe de zoom a ~1,5 s, íconos que rebotan).
8. **Seguimiento:** el Analista compara retención por tipo de gancho cuando haya ≥ 5 piezas por tipo y escribe la conclusión en `research/`.
- **Sin whoosh de transición (orden de Felipe, 06/12/2026 13:36: "el woosh de transición no queda bien, eliminalo"):** el render ya NO pone el whoosh entre escenas (`render/src/Video.jsx`; solo sonaría con `"whoosh": true` en el storyboard, que NO se usa). Quedan el barrido visual, el pop suave de entrada de cada escena y la música. La interrupción de patrón se logra con imagen (escena, zoom, personaje, ícono), no con whoosh.
- **Dinamismo:** no repetir el mismo tipo de escena seguido; un `personaje`, `dialogo` o `escenario` cada 3–4 escenas; preguntas abiertas que se responden más adelante.

## media/<ID>/storyboard.json
```json
{
 "id": "L002", "formato": "16:9" | "9:16", "tema": "flat" | "stickman" | "noche", "escenario": "ciudad",
 "categoria": "A-G", "idea": "I0xx", "verificado": true,
 "verificacion": {"por": "verificador", "fecha": "AAAA-MM-DD", "notas": "qué se comprobó y dónde"},
 "emocion": 0.55,
 "escenas": [ {"tipo": "...", "narracion": "texto hablado", "voz": "narrador", "escenario": "...", ...props} ]
}
```
- `narracion`: lo que dice la voz (≤ 30 palabras por escena en largos, ≤ 12–14 en Shorts). Números en palabras ("tres coma siete").
- `voz` (opcional): `narrador` (Nahuel, por defecto) o cualquier perfil aprobado de la línea "Voces" de arriba (diálogos: alternar narrador con `el_juanchi`, `el_mirta`, etc.). Las voces `grave`, `aguda` y `mujer` están PROHIBIDAS (orden de Felipe 03/12: suenan robóticas); si aparecen, `tts.py` las cambia por el narrador. Personajes femeninos: `el_mirta` o `el_milagros`. Solo los perfiles con `credito: true` (Piper sharvard, sin uso) agregan crédito CC BY.
- `*palabra*` resalta en color de acento. `dur`, `audio`, `palabras` e `id` los completa el sistema.
- Escenas con cifras (numero, barras, linea, iconos) llevan `fuente` (R09). Ejemplos ilustrativos: decirlo en pantalla y en `fuente`.
- Toda frase de voz se verifica con Whisper (sin muletillas, repeticiones, cortes ni pausas largas) y se regenera si falla.

## Escenarios (`escenario`)
ciudad, campo, espacio, interior (u oficina), laboratorio, antiguo, abstracto.

## Personajes (stickman a color)
`pose`: neutral, piensa, sorpresa, señala, camina, corre, triste, feliz, explica, sostiene · `objeto`: ícono en la mano ·
`ropa` (0–5, color de remera), `tono` (0–3, piel), `peinado` (0–3), `expresion` (sonrisa, feliz, sorpresa, triste, piensa), `flip`.

## Íconos (`iconos`, `objeto`, `objeto_grande`, `iconos_items`)
dinero, moneda, bombilla, cerebro, reloj, globo, casa, auto, pan, corazon, rayo, libro, cohete, lupa, grafico, baja, sube, estrella, fuego, gota,
arbol, telefono, check, cruz, pregunta, alerta, escudo, llave, trofeo, ojo, planeta, luna, sol, personas, balanza, bandera, calendario, fabrica, ciencia.
`modo_iconos`: flotar (por defecto), lluvia, fila.

## Tipos de escena
| tipo | props |
|---|---|
| gancho | texto (3–7 palabras gigantes), etiqueta?, numero? (en vez del personaje), pose?, objeto?, objeto_grande?, iconos[] |
| titulo | texto, sub?, iconos? |
| pregunta | texto, etiqueta?, pose?, iconos? |
| texto | lineas[] (la primera grande) o texto; pose?/objeto? (personaje al lado; `personaje: false` lo quita) |
| numero | valor, prefijo?, sufijo?, decimales?, etiqueta, fuente, iconos? |
| barras / linea | titulo, datos[{nombre, valor, etiqueta_valor?}], fuente |
| comparacion | titulo?, a{titulo, puntos[], icono?}, b{titulo, puntos[], icono?} |
| lista | titulo?, items[], iconos_items[]? |
| linea_tiempo | titulo?, hitos[{fecha, texto}] (3–5) |
| iconos | titulo, total, marcados, columnas, fuente ("1 de cada N") |
| personaje | pose, globo?, objeto?, iconos?, modo_iconos? |
| dialogo | a{pose, ropa…}, b{pose, ropa…}, habla: "a"/"b", globo |
| escenario | pose (camina/corre se desplazan), objeto?, texto? (cartel), iconos?, modo_iconos? |
| cita | texto, autor (solo citas verificadas; si es paráfrasis, decirlo) |
| planeta | texto?, color?, luna? |
| cierre | texto? |
| escena3d | texto? (cartel arriba), fondo3d? (preset; si falta, sale del `escenario`). Solo el clip 3D de Blender, sin tarjetas |

## Escenas 3D con Blender (orden de Felipe, 05/12/2026: Blender como herramienta principal)
- Cualquier escena puede llevar `"fondo3d": "<preset>"`: en vez del fondo plano, `produce.py` renderiza con Blender (`pipeline/blender3d.py`) un clip 3D de la duración de la escena, con los colores del `tema`, y Remotion dibuja encima lo de siempre (textos, stickman, íconos, subtítulos). `"fondo3d": "auto"` toma el preset del `escenario`.
- Presets: `planeta` (globo low-poly girando con luna y anillo), `ciudad` (avenida con edificios y autos, cámara avanzando), `dinero` (lluvia de monedas, pilas y billete), `cohete` (despegue entre nubes y estrellas), `campo` (lomas, árboles, casa, camino), `cerebro` (dos hemisferios con chispas que orbitan), `reloj` (agujas girando, cubos flotando), `grafico` (barras 3D que crecen + flecha). `tema3d` opcional cambia la paleta solo de esa escena.
- Estilo: low-poly plano con 3 tonos por cara y contorno de tinta, para que combine con el flat/stickman. 720p a 15 cuadros/s (Remotion lo escala); medido en Actions: ~12 s de máquina por segundo de clip. `grafico` es decorativo (alturas al azar): nunca usarlo para mostrar cifras reales; para datos van las escenas `barras`/`linea`.
- Cuánto usar: Shorts 1–3 escenas 3D (tope 30 s; ideal el gancho o el giro), largos 6–10 (tope 120 s ≈ 25 min de Actions; gancho, re-ganchos y cambios de capítulo). Lo que pase el tope queda con fondo plano automáticamente. Si Blender falla, la escena sale con fondo plano y queda un aviso: nunca frena la pieza.
- Muestras de todos los presets: workflow `blender_muestras.yml` → release `blender-muestras` (hojas `hoja_16x9.jpg` y `hoja_9x16.jpg`). Nuevos presets se agregan en `blender3d.py` (lista `PRESETS`).

## media/<ID>/meta.json
```json
{"id": "L002", "idea": "I0xx", "categoria": "A-G", "titulo": "≤ 70 caracteres, sin mayúsculas gritadas",
 "descripcion": "... \n\nFuentes:\n- ...", "etiquetas": ["..."], "categoria_youtube": "27",
 "leyenda": "texto para TikTok/Reels con hashtags", "largo_relacionado": "L00x (solo Shorts que salen de un largo)",
 "miniatura": {"texto": "≤ 4 palabras *acento*", "etiqueta": "opcional", "numero": "o", "pose": "o", "objeto_grande": "ícono", "iconos": [], "tema": "flat"},
 "demo": false}
```
`demo: true` = pieza de muestra: se produce pero NUNCA se publica.
Categorías de YouTube: 27 Educación, 28 Ciencia y tecnología, 22 Personas y blogs, 24 Entretenimiento.
