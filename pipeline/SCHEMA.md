# Formato de guion (storyboard) y meta

## Estilo obligatorio (orden de Felipe, 03/12/2026)
- **Flat motion / vector plano / stickman a color.** Temas: `flat` (día), `stickman` (pastel cálido), `noche` (azul profundo). Rotar (R03).
- **Nada vacío ni plano:** cada escena tiene un escenario ilustrado (`escenario`), y al menos 1 de cada 2 escenas tiene personaje (`pose`, `objeto`) o íconos (`iconos`). Sin relleno innecesario: máximo 3 íconos por escena.
- **Gancho de 5 segundos:** la escena 1 es `gancho` (≤ 5,5 s, ≤ 14 palabras): pregunta o dato imposible de ignorar + personaje reaccionando + 1–3 íconos. Además, `meta.miniatura` es OBLIGATORIO: `produce.py` dibuja con él la PORTADA en el formato del video y la pone como primeros 2 cuadros (orden de Felipe 03/12, `research/r004_portadas.md`). Portada = 2–4 palabras enormes con *acento*, etiqueta (año/lugar/cifra), personaje con emoción clara e ícono grande; que se entienda en un vistazo en el feed.
- **Duración de los largos (orden de Felipe, 03/12/2026):** entre 10:00 y 14:59 (600–899 s; R02 lo controla). Con escenas de ≤ 14 s hacen falta unas 60–90 escenas y ~1.500–2.200 palabras de narración. Llegar con contenido real (más casos, ejemplos, preguntas y escenarios), nunca con relleno ni escenas estiradas. Si un tema no da para 10 minutos con datos verificados, se elige otro o se combinan dos ángulos del mismo tema.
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
- `voz` (opcional): `narrador` (clon A fiel, por defecto) u `hombre` (clon B fiel, segunda voz para diálogos). Las voces `grave`, `aguda` y `mujer` están PROHIBIDAS (orden de Felipe 03/12: suenan robóticas); si aparecen, `tts.py` las cambia por el narrador. No escribir personajes femeninos con voz propia: se cuentan con el narrador. Solo los perfiles con `credito: true` (Piper sharvard, sin uso) agregan crédito CC BY.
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
