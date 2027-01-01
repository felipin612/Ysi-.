---
name: largo-explicativo
description: Video largo / explicativo de YouTube. Usar cuando: 2 largos por semana (lunes y jueves 18:00), orden de Felipe 01/01/2027. Solo explicativos e informativos, tema a elección del Director, máximo 10:00 sin excepciones.
---

# Video largo / explicativo de YouTube

**Cuándo se usa:** 2 largos por semana (lunes y jueves 18:00), orden de Felipe 01/01/2027. Solo explicativos e informativos, tema a elección del Director, máximo 10:00 sin excepciones.

## 1. Identidad visual
- Mismo lenguaje visual del canal (motor 2D, stickman a color, temas flat/stickman/noche/archivo/rayosx), 16:9; 6 escenas "de impacto" mínimo (gancho, re-ganchos, capítulos).
- 01/01/2027 (C008): `"motor": "motor2d"` en 16:9. Títulos arriba, un `tema` distinto por capítulo (escena `tema`), sticker principal con `"grande": true`, dibujo animado propio en las escenas que explican, `poses` con un cambio a mitad de toda escena de más de 6 s. Primer uso: L010. Duración medida por `dur`: 360-600 s; dejar 8 s de margen.
- Duración: 6:00 a 10:00 (360-600 s), NUNCA más de 10:00 (R02, orden 01/01/2027); contenido exclusivamente explicativo e informativo (`"tipo_largo": "explicativo"`), sin introducción larga ni relleno, atención desde el segundo 1. Portada con FORGEGUI/ChatGPT.

## 2. Guion y narrativa
- Estructura por capítulos con re-gancho cada 60-90 s, bucle abierto, cierre en bucle; guion dinámico con humor en el tono (no en los datos).
- Investigación más profunda y fuentes primarias; "cuanto más interesante, atractivo y detallado mejor" (04/12).

## 3. Hooks
- Los primeros 5-15 s deciden; gancho visual + verbal, promesa concreta, cero introducción; re-ganchos que reabren la curiosidad en cada capítulo.

## 4. Edición (ritmo, transiciones, cortes, efectos, subtítulos, música, SFX, voz)
- Cambio visual cada ≤ 3 s, ilustraciones y stickers con propósito, subtítulos cine, SFX mínimos; voz del largo: LUCA (`el_luca`, `tPj27q4aRdkqwcZ2tKGY`) según orden 25/12, a su propio ritmo.

## 5. Producción (herramientas, proceso, recursos)
- Pedido con ≥ 48 h de anticipación (un hueco de largo en el calendario es un error a corregir en el mismo ciclo); producción puede tardar ~3 h en Actions; ElevenLabs solo con lo que sobra tras la reserva de Shorts (si no, Chatterbox con la misma voz).
- Miniatura propia SIEMPRE (nunca cuadro automático): `<ID>_mini.jpg` por Composio/Windsor tras la salida; etiquetas `meta.etiquetas`.

## 6. Optimización por plataforma (YouTube Shorts / TikTok / Instagram Reels)
- YouTube `regularVideo`, `categoryId` de meta, `madeForKids: false`, `isAiGenerated: true`, descripción con capítulos (`yt-chapters`) y etiquetas; Shorts-tráiler opcionales del mismo tema (máx. 1 por día) con `largo_relacionado`.

## 7. Retención
- Capítulos con promesa, curva de intensidad, evitar caídas a mitad: el Analista revisa la retención por tipo de gancho y por minuto.

## 8. Referencias
- r003 (duración), r005 (explicativos y gancho), r009, r015, r018 (miniaturas variadas), correos 02/12, 03/12, 04/12 00:55, 07/12, 13/12, 19/12, 22/12, 24-25/12.

## Reglas comunes (valen para TODOS los estilos; copiadas acá para que esta skill sea independiente)
- Reglas que nunca se rompen (CLAUDE.md): nada inventado (cada cifra en pantalla con `fuente`); nada se publica sin `GATE PASS`
  (nunca se edita `pipeline/rules.json`); costo cero (solo el plan Creator de ElevenLabs ya autorizado y su cupo); nada de borrar
  historial; sin claves en el repo; correos solo a Felipe; no copiar a otros creadores (se toma el estilo, no personajes, guiones,
  voz ni escenas); máximo 2 reintentos; informe honesto.
- Gancho: manda la estrategia viral de 6 principios (r017) y el sistema viral (r020): ≥ 4 ganchos de tipos distintos evaluados 1-5
  (frena, curiosidad, sorpresa, necesidad) + `mejora`; elegir el de mayor puntaje (≥ 16/20); 1.ª frase ≤ 14 palabras; cero saludo/intro.
  Shorts (C007, 31/12): la 1.ª frase AFIRMA algo concreto; la pregunta va en la 2.ª (el título puede preguntar y el cierre pregunta). No rige para Roblox ni largos.
  Campos `meta.gancho`, `meta.retencion`, `meta.loop`, `meta.compartible`; controles `guion_check.py` → GUION OK y `viral.py check` → VIRAL OK.
- Guion dinámico (r016): voz de amigo curioso; ≥ 5 de 7 herramientas (segunda persona, comparación visual, escalada, humor ligero,
  reacción del narrador, giro, remate para compartir); frases de 8-18 palabras escritas para el oído; 1-2 palabras clave por escena entre *asteriscos*.
- VOZ (orden 24-25/12, TODAS las voces): cada voz conserva SU ritmo, pausas, entonación de preguntas y énfasis; no se recortan pausas ni se acelera
  el audio; cola de 0,24 s tras la última palabra (tts.py); verificar con Whisper que ninguna palabra quede cortada. Voz por el conector de
  ElevenLabs (`creative_generate_speech`, una sola generación por frase; nunca repetir para "reintentar"); respetar `account_get_usage` y la reserva de Shorts.
- Audio limpio: `data/qc/<ID>_audio.json` con `"aceptada": true` antes de programar. SFX sin "sonidito" por cada recurso: solo impacto del gancho
  y un "ding" de palabra clave como máximo cada 6 s (`capa_sfx.py`).
- Edición dinámica (r012): un cambio visual cada 2-3 s en Shorts (3 s en largos), zooms/golpes en palabras clave, subtítulos que forman parte de lo visual.
- Miniatura/portada (r010, r015, r018): `meta.miniatura` con idea única, 2-3 palabras, un elemento que destaca, referencias investigadas (5-10) y composición/
  paleta/patrón DISTINTOS de las 2 piezas anteriores; `miniatura_check.py` → MINIATURA OK. El primer cuadro del video ES la portada (`thumbnailOffset: 0`).
- Control de calidad (7 preguntas de Felipe) anotado en `meta.control_calidad`: miniatura, voz sin silencios, visual = narración, suficientes recursos,
  ritmo, ¿parece profesional?, ¿dan ganas de verlo hasta el final y de mandárselo a alguien? Mirar `hoja_control` (12 fotogramas) antes de programar.
- Publicación: Buffer (YouTube Short/largo, Reels, TikTok; `isAiGenerated: true`), horarios y límites de `data/calendar.json` y de la orden C002. Registrar con `posts.py`.
  Un Short de tema distinto de los largos NUNCA dice "la historia completa está en YouTube" (R15).
- Herramientas para codear (orden 25/12): usar las que den mejor resultado entre las disponibles en la nube y en Actions: Node.js, Python, Three.js,
  Remotion, Blender (`bpy`), ffmpeg, Chrome sin pantalla/Playwright, librerías npm/pip libres. VS Code de escritorio no corre en estas tareas en la nube:
  el código se escribe y prueba con editor + shell en la propia sesión y en los workflows de GitHub Actions. Todo igual pasa por GATE PASS y control visual.
- Aprendizaje: `aprendizaje.py` compara técnica × métrica; conclusiones con ≥ 5 piezas por grupo; 1 de cada 4 Shorts prueba algo poco usado; sin plantilla.
- Memoria de Jarvis: `python pipeline/memoria.py contexto "<tarea>"` al empezar y registrar lo aprendido al terminar.
