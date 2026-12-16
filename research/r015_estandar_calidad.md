# r015 · Estándar de calidad profesional + voz argentina Martin (correos de Felipe 16/12 20:16 y 20:20 ART)

## Qué pidió Felipe
1. **Miniaturas** (máxima prioridad): mucho más llamativas, pensadas para CTR; protagonista (persona/personaje) al centro o a un lado y texto grande al otro; expresiones, contraste, luz, color, contornos, sombras, profundidad, fondos trabajados; nada genérico ni repetido; VARIACIÓN constante (composición, posición, tipografía, colores, fondos, estilo); investigar miniaturas exitosas del nicho antes de diseñar (inspiración, no copia).
2. **Voz ElevenLabs** natural y conversacional: sin pausas largas ni silencios artificiales, puntuación y guion pensados para leerse fluido, transiciones naturales, velocidad dinámica sin acelerar todo, énfasis y variación de energía.
3. **Recursos visuales** directamente relacionados con lo que se narra (íconos, gráficos, estadísticas, diagramas, comparaciones, 2D/3D, flechas, mapas, recreaciones), sincronizados con la voz, con razón de existir; y que **no suene un "sonidito" (woosh, etc.) cada vez que aparece un recurso**.
4. **Investigar referencias** de cómo se representa profesionalmente cada concepto y recrearlo (Blender, diseño, animación) cuando haga falta.
5. **Edición y retención**: dinámica, limpia, sin efectos porque sí ni relleno; cambios visuales en momentos estratégicos.
6. **Identidad visual** coherente sin que los videos sean copias; tipografía, paleta, luz, composición, animaciones suaves, exportación. **El personaje tiene que ir variando**, hacer cosas distintas, **mover la boca cuando se escucha la voz** y moverse (brazos, piernas).
7. **Autonomía**: analizar tema → investigar referencias → elegir recursos y estilo → planificar miniatura y estructura → optimizar guion para narración → producir → control de calidad (6 preguntas). Calidad antes que velocidad.
8. (20:20) Usar la voz argentina nueva **Martin - Customer Service** "en los videos de Argentina y etc".

## Qué quedó implementado hoy (16/12, ciclo de correo)
| Pedido | Cambio | Dónde |
|---|---|---|
| Voz Martin | Perfil `el_martin` (voice_id `9FG0AH71kXEuvM9IJg7u`, cordobés, joven); `narrador_ar` hereda de él (antes Juanchi). Juanchi queda secundaria. Respaldo Chatterbox con la muestra pública (la baja `tts.py` en Actions). | `pipeline/voice.json`, `brand/voces/elevenlabs_elegidas.json`, `pipeline/assemble.py` |
| Silencios artificiales | Antes: 0,12 s de cola + 0,35 s de pausa + 0,15 s de respiro ≈ 0,6 s entre frases, y si la animación de la escena pedía más tiempo que la frase (ej. barras 4,5 s con 2 s de voz) quedaban **2–3 s mudos**. Ahora: cola 0,09 s, pausa 0,22 s, respiro 0,10 s (≈ 0,4 s, respiración natural) y como máximo 0,5 s de relleno mudo. Los valores se escriben en el storyboard para que render, ritmo y GATE (R11) usen lo mismo. | `pipeline/assemble.py`, `pipeline/tts.py` |
| Voz más expresiva | `voice_settings` ElevenLabs: stability 0,40 (antes 0,50), style 0,35 (antes 0,25), similarity 0,80, speaker_boost, speed 1,04 (ritmo apenas más ágil sin acelerar el audio). | `pipeline/voice.json` (`elevenlabs.voice_settings`), `pipeline/tts.py` |
| Sin "sonidito" en cada recurso | Apagados por defecto: pop de entrada de escena, pop de cada sticker y swish de barrido. Quedan el impacto del gancho y un "ding" de palabra clave como máximo cada 6 s. Las 45 piezas ya producidas llevan `"pop_escena": true` para que la limpieza de audio siga encontrando su pop. | `render/src/Video.jsx`, `pipeline/capa_sfx.py`, `pipeline/efectos_fit.py` |
| Personaje que habla y se mueve | Lip-sync: la boca se abre y cierra por sílaba durante cada palabra (tiempos reales de Whisper); mientras habla gesticula con los brazos, pasa el peso de pierna y asiente. En diálogos solo mueve la boca el que habla. Probado con fotogramas de S040. | `render/src/Stickman.jsx`, `render/src/Scenes.jsx` |
| Personaje que varía | 6 formas de pelo (corto, rulos, largo, pelado, gorra, rodete), anteojos, tono de piel, color de pelo y ropa elegidos por el id del video (cada pieza tiene su protagonista; los secundarios salen distintos). También en la portada. Se fija a mano con `semilla_personaje` / `forma` / `tono` / `peinado` / `anteojos`. | `render/src/Video.jsx`, `Scenes.jsx`, `Miniatura.jsx` |

## Reglas nuevas para cada producción (Guionista, Director creativo, Producción)
1. **Antes de la miniatura**: WebSearch de 5–10 miniaturas exitosas del nicho del video; anotar en `meta.miniatura.referencias` (lista corta: "canal/tema → recurso que se toma: contraste rojo-negro, cara de sorpresa a la izquierda, número gigante…"). Nunca copiar composición, personajes ni texto.
2. **Miniatura**: protagonista grande (personaje con emoción clara u objeto) a un lado, 2–4 palabras enormes al otro, contorno y sombra, fondo con profundidad; alternar `composicion`, `lado`, `paleta`, `pose`/`expresion` y personaje respecto de las 3 anteriores (`miniatura_check.py` lo controla).
3. **Guion para el oído**: frases de 8–18 palabras, conectores naturales ("y ahí…", "pero ojo…", "resulta que…"), puntuación que marca dónde va el énfasis (comas, signos de pregunta y exclamación), nada de enumeraciones leídas como lista, cifras escritas como se dicen.
4. **Cada escena muestra lo que se dice**: el recurso (ícono, gráfico, diagrama, mapa, recreación 3D) llega en la palabra que lo nombra; si el concepto no tiene representación en la biblioteca, se busca cómo se representa profesionalmente y se dibuja (SVG en `Ilustraciones.jsx`/`Iconos.jsx`) o se recrea en Blender. Nada de escenas de relleno.
5. **Personaje con acciones distintas**: no repetir la misma pose en dos escenas seguidas; usar `camina`, `corre`, `señala`, `explica`, `sostiene`, `piensa`, `feliz`, `sorpresa` según lo que pasa.
6. **Control de calidad antes de programar** (`meta.control_calidad`, una línea por pregunta): ¿la miniatura genera curiosidad y destaca?, ¿la voz suena natural y sin silencios?, ¿lo visual corresponde con lo narrado?, ¿alcanzan los recursos para explicar?, ¿el ritmo sostiene la atención?, ¿parece profesional? Si una respuesta es "no", se corrige y se vuelve a producir antes de programar.

## Pendiente (no hecho hoy; queda para el Especialista en animación y el ciclo de Producción)
- Miniaturas con fondos de más profundidad (luz volumétrica, bokeh, objeto 3D de Blender detrás del protagonista) y 2 tipografías nuevas para alternar. La estructura (composición, lado, paleta, personaje) ya varía; falta subir el acabado.
- Más poses y acciones del personaje (salta, se sienta, apunta a un gráfico, sostiene un objeto con las dos manos) y expresiones más marcadas para miniaturas (enojo, miedo, risa).
- Verificar en la primera pieza nueva: silencios entre escenas (medir con ffmpeg `silencedetect`, objetivo: ninguno > 0,6 s dentro de la narración), que el conector acepte `model_parameters.voice_settings`, y escuchar a Martin en un tema argentino.
- Comparar retención de las primeras ≥ 5 piezas con el estándar nuevo contra las 5 anteriores (Analista).

## Límites que siguen
Costo cero salvo el plan Creator de ElevenLabs ya autorizado (no se compran créditos extra); Higgsfield/TryBloom no se usan; nada se publica sin GATE PASS; no se copia a otros creadores (las referencias son inspiración).
