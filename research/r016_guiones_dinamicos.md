# r016 · Guiones dinámicos y divertidos (correo de Felipe 16/12/2026 22:11 ART)

## Qué pidió Felipe
> "Necesito que empieces a hacer los guiones más dinámicos y divertidos, no solo un guion simple, corto y explicativo, que tenga entusiasmo y que te den ganas de ver el video. Esa es la idea, tú extiéndela y aplícala, luego pásale todo a cada trabajador correspondiente."

## Diagnóstico (por qué hacía falta)
Los guiones recientes son correctos pero planos. Ejemplo real, S041 ("¿Por qué el cielo es celeste?"): 12 frases cortas, todas afirmaciones del mismo largo y el mismo tono ("La luz del Sol parece blanca, pero trae todos los colores del arcoíris." / "Porque viaja en ondas más cortas que el rojo."). Tienen el dato, el gancho y las palabras clave, pero les falta:
- **Alguien que cuente**: no hay narrador con personalidad, nadie se sorprende, nadie bromea.
- **Escalada**: cada frase pesa lo mismo; no hay "y eso no es lo más loco".
- **Imágenes mentales**: se explica con términos ("ondas más cortas") y no con comparaciones que se vean ("como una pelotita de pinball").
- **El espectador**: no se le habla, no se le pone en la escena, no se le desafía.
- **Remate**: termina con el dato, no con una frase que dé ganas de mandárselo a alguien.

## La idea extendida: el narrador es un amigo que no puede creer lo que te está contando
Cada guion se escribe como si un amigo muy curioso, rápido y con humor te contara algo que acaba de descubrir. Entusiasmo real (no gritos ni "¡increíble!" vacío): el entusiasmo sale de la sorpresa, del ritmo y de las comparaciones.

### 1. Siete herramientas obligatorias (cada guion usa al menos 5)
| Herramienta | Qué es | Ejemplo (tema cielo) |
|---|---|---|
| **Segunda persona** | Poner al espectador dentro de la escena (tú, te, tu). | "Si mañana te despertaras en la Luna, el cielo de mediodía sería negro como a medianoche." |
| **Comparación visual** | Explicar con algo cotidiano que se pueda dibujar. | "El azul choca con el aire como una pelotita de pinball: rebota para todos lados." |
| **Escalada / re-gancho** | Cada bloque sube la apuesta. | "Y eso no es lo más raro. En Marte, el atardecer es azul." |
| **Humor ligero** | Un chiste, exageración o comentario del narrador por cada 20–30 s (nunca sobre personas reales ni grupos). | "El violeta también rebota… pero tus ojos, sinceramente, no le prestan mucha atención." |
| **Reacción del narrador** | Momentos de asombro, duda o complicidad. | "Espera, espera. Si el violeta rebota más… ¿por qué el cielo no es violeta?" |
| **Contraste / giro** | Lo que todos creen vs. lo que pasa. | "Todos dicen 'el cielo refleja el mar'. Spoiler: no." |
| **Remate para compartir** | Última frase que conecta con el gancho y da ganas de mandarlo. | "Así que la próxima vez que mires el cielo, recuerda: estás viendo luz que rebotó millones de veces solo para llegarte." |

### 2. Estructura con curva de energía
Short (30–60 s):
1. **Gancho (0–3 s)** · la imagen o dato más fuerte, sin presentación.
2. **Pregunta que pica (3–8 s)** · el espectador se hace la pregunta en voz alta.
3. **Primera explicación con comparación (8–25 s)** · algo que se ve.
4. **Giro (25–40 s)** · "pero hay un detalle…", lo que nadie espera.
5. **Remate con humor o asombro (40–55 s)** · cierra el bucle del gancho.

Largo: la misma curva repetida por capítulo (cada 60–90 s un re-gancho), con un "personaje" o escena dramatizada por capítulo (recreación breve, diálogo de 2–3 voces, "imagina que estás en…").

### 3. Ritmo de las frases (para el oído)
- Mezclar largos: una frase de 12–18 palabras, una de 3–6 ("Spoiler: no."), una pregunta. Nunca tres frases seguidas con la misma forma.
- Al menos 1 pregunta o exclamación cada 2–3 escenas; puntuación que marque la emoción (ElevenLabs la interpreta: "¿Y sabes qué?", "Nada. Cero.").
- Conectores de charla: "y ahí…", "pero ojo…", "resulta que…", "ahora, lo más loco…", "a ver…".
- Nada de listas leídas ni frases de manual ("Es importante destacar que…", "En este video veremos…").
- Español neutro (regla del canal); en temas argentinos con Martin se pueden usar expresiones argentinas que la voz diga natural, sin caricatura.

### 4. Lo que NO cambia (límites)
- **Cero datos inventados** (regla 1): el humor y la exageración van en el tono, nunca en las cifras. Una exageración se marca como tal ("una cantidad ridícula", no "un trillón" si no es el dato). El Verificador revisa que ninguna broma cambie un hecho.
- **Sin copiar** frases, chistes ni muletillas de otros creadores (regla 7), incluido el cierre de ATOM.
- Humor sin burlas a personas reales, grupos, religiones ni tragedias. En temas serios (guerras, muertes, desastres) el entusiasmo es curiosidad y asombro, no chiste.
- R15, GATE y miniaturas siguen igual.

### 5. Antes y después (S041, mismo dato, mismas fuentes)
**Antes:** "La luz del Sol parece blanca, pero trae todos los colores del arcoíris. Al chocar con el aire, el azul rebota para todos lados. Porque viaja en ondas más cortas que el rojo."
**Después:** "La luz del Sol parece blanca, ¿no? Pues es una mentirita: adentro viaja *todo* el arcoíris, apretado. Y cuando choca con el aire, el azul se pone como una pelotita de pinball: *rebota* para todos lados. ¿Por qué él y no el rojo? Porque el azul viaja en ondas más cortitas, y el aire lo frena a cada rato."

## Cómo se aplica (sistema)
- `meta.guion_vivo` (obligatorio en todo guion nuevo desde el 17/12):
  ```json
  "guion_vivo": {
    "tono": "amigo que no puede creer lo que cuenta",
    "herramientas": ["segunda_persona", "comparacion", "escalada", "humor", "reaccion", "giro", "remate"],
    "comparaciones": ["el azul como pelotita de pinball"],
    "chistes": ["los ojos no le prestan atención al violeta"],
    "giro": "En Marte el atardecer es azul",
    "remate": "estás viendo luz que rebotó millones de veces solo para llegarte",
    "curva": ["gancho", "pregunta", "comparacion", "giro", "remate"]
  }
  ```
- `pipeline/guion_check.py storyboard media/<ID>/storyboard.json media/<ID>/meta.json` → `GUION OK` antes de subir el pedido (como `miniatura_check.py`). Mide: herramientas declaradas (≥ 5), segunda persona en la narración, preguntas/exclamaciones, frases variadas (no 3 seguidas del mismo largo y forma), frases de manual prohibidas, y que comparaciones/chistes/giro/remate declarados aparezcan de verdad en la narración. Informe en `data/qc/<ID>_guion.json`.
- `meta.control_calidad` suma una 7.ª pregunta: **"¿Dan ganas de verlo hasta el final y de mandárselo a alguien?"**.

## Qué recibe cada trabajador
| Trabajador | Qué cambia |
|---|---|
| Guionista | Escribe con la voz del "amigo que no puede creer lo que cuenta", usa ≥ 5 de las 7 herramientas, llena `meta.guion_vivo` y corre `guion_check.py` antes de entregar. 3 ganchos como siempre; ahora también 2 remates alternativos y elige el mejor. |
| Investigador de temas | Puntúa las ideas también por "¿se puede contar con humor y comparaciones?" y anota en el banco una comparación o giro posible por idea. |
| Verificador | Revisa que ningún chiste, comparación o exageración cambie un dato; si una comparación es engañosa, propone otra. |
| Director creativo | Cada comparación y cada chiste tiene su imagen (la pelotita de pinball se ve); el personaje reacciona (sorpresa, risa, duda) en los momentos marcados. |
| Especialista en animación / motion | Poses y expresiones de reacción (sorpresa, risa, "¿en serio?"), gags visuales cortos sincronizados con el remate. |
| Generador de voces | Respeta la puntuación emotiva; no "limpia" signos de pregunta/exclamación; mismo voice_settings (style 0,35 ya da expresividad). |
| Editor audiovisual | Deja respirar el remate (pausa corta antes del chiste, dentro del máximo de 0,5 s) y pone el golpe/ding en la palabra del remate, no en cualquier palabra. |
| Control de calidad | 7.ª pregunta en `meta.control_calidad`; si la respuesta es "no", se reescribe antes de producir. |
| Analista | Compara retención promedio y compartidos de las primeras ≥ 5 piezas con guion dinámico contra las 5 anteriores, y por herramienta usada. |
| Investigador de tendencias | En cada investigación, anota recursos de narración que funcionan (estructuras, tipos de humor) sin copiar textos. |
