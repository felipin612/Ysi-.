---
name: miniaturas-y-portadas
description: Miniaturas y portadas (acompañan a todos los estilos). Usar cuando: Toda pieza: la portada son los primeros 2 cuadros del MP4 y los largos de YouTube suben `<ID>_mini.jpg`.
---

# Miniaturas y portadas (acompañan a todos los estilos)

**Cuándo se usa:** Toda pieza: la portada son los primeros 2 cuadros del MP4 y los largos de YouTube suben `<ID>_mini.jpg`.

## 1. Identidad visual
- Una sola idea, un protagonista, 2-3 palabras (máx. 4) que no copian el título, un elemento que destaca; composiciones: heroe, personaje, numero, versus, flecha, zoom + titular, centro, reaccion, diagonal, archivo; fondos con `patron` (rayos, puntos, cuadrícula, ondas, liso, papel); expresiones incl. `cansado`.

## 2. Guion y narrativa
- `meta.miniatura` con `idea` elegida tras leer el guion completo, `referencias` de 5-10 miniaturas exitosas del nicho (qué recurso se toma, sin copiar).

## 3. Hooks
- La miniatura es el primer gancho: emoción clara, contraste, contorno, sombra, profundidad y legible en el celular.

## 4. Edición (ritmo, transiciones, cortes, efectos, subtítulos, música, SFX, voz)
- `render/src/Miniatura.jsx`; el personaje de la portada varía solo (peinado, piel, anteojos) salvo que se fije.

## 5. Producción (herramientas, proceso, recursos)
- `miniatura_check.py meta media/<ID>/meta.json` → MINIATURA OK: FALLA si repite la composición de las 2 anteriores, la paleta de la anterior o si > 2 de cada 4 usan el esquema clásico texto + protagonista.

## 6. Optimización por plataforma (YouTube Shorts / TikTok / Instagram Reels)
- Vista en celular `vista_movil` junto a `hoja_control`; `thumbnailOffset: 0` en Instagram y TikTok; YouTube por Composio `YOUTUBE_UPDATE_THUMBNAIL` (respaldo Windsor).

## 7. Retención
- Variación constante contra la "repetitividad" (YouTube no monetiza canales repetitivos, correo 19/12).

## 8. Referencias
- r004, r010, r015, r018; correos 03/12 20:43, 10/12 18:00, 16/12 20:16, 19/12 19:25.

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
