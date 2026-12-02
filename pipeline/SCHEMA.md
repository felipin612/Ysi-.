# Formato de guion (storyboard) y meta

## media/<ID>/storyboard.json
```json
{
 "id": "L002", "formato": "16:9" | "9:16", "tema": "flat" | "stickman" | "infografia" | "cine",
 "categoria": "A-G", "idea": "I0xx", "verificado": true,
 "verificacion": {"por": "verificador", "fecha": "AAAA-MM-DD", "notas": "qué se comprobó y dónde"},
 "emocion": 0.55,
 "escenas": [ {"tipo": "...", "narracion": "texto hablado", ...props} ]
}
```
- `narracion`: lo que dice la voz. Máximo ~30 palabras por escena (R07: ≤ 14 s en largos, ≤ 6 s en Shorts → ~12 palabras).
- La primera escena dura ≤ 4,5 s y tiene ≤ 8 palabras (ideal 5-6) y es titulo, pregunta, numero o personaje (R06).
- `*palabra*` resalta en color de acento. `dur`, `audio` e `id` los completa el sistema.
- Escenas con cifras (numero, barras, linea, iconos) llevan `fuente` (R09). Ejemplos ilustrativos: dilo en pantalla y en `fuente`.
- Números en la narración: escritos en palabras ("tres coma siete días") para que la voz los lea bien.

## Tipos de escena
| tipo | props |
|---|---|
| titulo | texto, sub? |
| pregunta | texto, etiqueta? |
| texto | lineas[] (la primera grande) o texto |
| numero | valor, prefijo?, sufijo?, decimales?, etiqueta, fuente |
| barras | titulo, datos[{nombre, valor, etiqueta_valor?}], fuente |
| linea | titulo, datos[{nombre, valor, etiqueta_valor?}], fuente |
| comparacion | titulo?, a{titulo, puntos[]}, b{titulo, puntos[]} |
| lista | titulo?, items[] |
| linea_tiempo | titulo?, hitos[{fecha, texto}] (3-5) |
| iconos | titulo, total, marcados, columnas, fuente |
| personaje | pose (neutral, piensa, sorpresa, señala, camina, triste, feliz), globo?, flip? |
| cita | texto, autor (solo citas verificadas; si es paráfrasis, decirlo en autor) |
| planeta | texto?, color?, luna? |
| cierre | texto? |

Ritmo recomendado: no más de 2 escenas seguidas del mismo tipo; un `personaje` o `pregunta` cada ~5 escenas en los largos (reenganche); preguntas abiertas que se responden más adelante.

## media/<ID>/meta.json
```json
{"id": "L002", "idea": "I0xx", "categoria": "A-G", "titulo": "≤ 70 caracteres, sin mayúsculas gritadas",
 "descripcion": "... \n\nFuentes:\n- ...", "etiquetas": ["..."], "categoria_youtube": "27",
 "leyenda": "texto para TikTok/Reels con hashtags", "largo_relacionado": "L00x (solo Shorts)",
 "miniatura": {"texto": "≤ 4 palabras *acento*", "etiqueta": "opcional", "numero": "o", "pose": "o", "planeta": "#color", "tema": "flat"}}
```
Categorías de YouTube: 27 Educación, 28 Ciencia y tecnología, 22 Personas y blogs, 24 Entretenimiento.
