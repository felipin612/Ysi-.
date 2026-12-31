---
name: roblox-in-this-town
description: Roblox · "In This Town" / "Huss Huss Huss" (estilo nuevo, orden 25/12). Usar cuando: Short/Reel/TikTok de 15-75 s con estética de bloques tipo Roblox y la fórmula de la regla absurda del pueblo. Es un formato ADICIONAL: no reemplaza la estrategia actual (Felipe, 25/12). Se prueba en pequeño y se escala si los datos lo justifican.
---

# Roblox · "In This Town" / "Huss Huss Huss" (estilo nuevo, orden 25/12)

**Cuándo se usa:** Short/Reel/TikTok de 15-75 s con estética de bloques tipo Roblox y la fórmula de la regla absurda del pueblo. Es un formato ADICIONAL: no reemplaza la estrategia actual (Felipe, 25/12). Se prueba en pequeño y se escala si los datos lo justifican.

## 1. Identidad visual
- 27/12 (orden de Felipe 26/12, C006): COMPLETAMENTE EN 3D. `"estilo_visual": "bloques3d"` + `"motor": "motor2d"` → `motor2d/web/estilos/bloques3d.js`: Three.js en perspectiva, sol con sombras suaves, plástico mate, cámara que siempre se mueve. Es la única excepción al "no 3D" del 20/12. El 2D viejo (`roblox`) no se usa más.
- Pueblo propio y fijo: plaza de baldosas, torre con un reloj que es un ojo, panadería, escuela, casas, colectivo, faroles, interior de la torre con escalera. De día es gracioso; de noche es misterioso.
- Elenco propio: `prota` (buzo coral con "?" y gorra amarilla), `panadero`, `directora`, `chofer`, `vecino1` a `vecino4`. Cajas de bordes redondos y cabeza grande. Nada de avatares, logos ni recursos de Roblox ni de otros creadores (regla 7).

## 2. Guion y narrativa
- 52 a 57 s (tope del control: 59 s) con preguntas dentro de la historia: "En este pueblo…" + regla (0-3 s) → "¿Por qué?" → 3 preguntas con respuesta absurda → "Todos… excepto yo" → la noche → subida → lo prohibido → consecuencia → giro → pregunta al espectador.
- Santiago dice unos 13 caracteres por segundo: 17 frases y unos 680 caracteres dan 57 s con tres "huss". Calcular la duración con los tiempos de palabra del conector ANTES de subir el pedido.
- Cada video inventa su propia regla (original). Todo es FICCIÓN y se dice en la descripción. Un dato real del mundo lleva `fuente` y verificación. Sin burlas a personas ni a tragedias.
- Frases cortas, pero con preguntas y exclamaciones intercaladas: `guion_check.py` falla con 2 o más tramos de 3 frases planas.

## 3. Hooks
- El gancho ES la regla: la frase de apertura se oye Y se lee en el primer cuadro, sin intro ni logo. Cortar a la cara del personaje en "excepto yo".
- Tipos de gancho a evaluar por video (≥ 4): regla imposible, regla peligrosa, regla que rompe la física, regla social absurda, pregunta directa al espectador, cifra falsa-obvia que se desarma.
- Loop: el último cuadro vuelve al primero (la regla se repite o se invierte) para que el video se vea dos veces.

## 4. Edición (ritmo, transiciones, cortes, efectos, subtítulos, música, SFX, voz)
- Un plano distinto por frase (2 a 5 s) y cámara en movimiento en todos: acercarse a la cara, subir la escalera, picado sobre el pueblo, entrar en el ojo.
- Cada escena describe su plano con datos: `cam`, `mira`, `fov`, `actores`, `noche`, `ojo`, `respira`, `apagon`, `gato`, `colectivo` (lista completa al principio de `bloques3d.js`; ejemplo entero en `media/S062/storyboard.json`).
- "HUSS": es el audio de Felipe, TAL CUAL (`brand/sfx/huss_felipe.wav`, orden 27/12). Trae dos grupos de tres golpes en 1,8 s: UN solo tiempo en `s.huss`, puesto cuando termina la frase, y `pausa` de 1,1 a 1,4 en esa escena (en las demás, nunca menos de 0,22: R11 del GATE falla). El personaje y la torre se inflan en los seis golpes.
- Título en pantalla solo en el gancho y en el cierre; el resto, subtítulos palabra por palabra.

## 5. Producción (herramientas, proceso, recursos)
- Flujo estándar. Antes del pedido: `node motor2d/render.mjs <sb> x --stills=carpeta@…` con dos cuadros por escena y mirarlos. Filmar cuesta unos 0,53 s por cuadro con 2 páginas en paralelo (57,5 s = 15 min en la sesión y 27 min en Actions, medido el 27/12).
- Portada con arte propio: un cuadro del mismo motor SIN texto en `render/public/portadas/<ID>_v.jpg` (9:16) y `_h.jpg` (16:9), y `"imagen": "portadas/<ID>"` en `meta.miniatura`; el texto lo pone `Miniatura.jsx`. Cero créditos.
- Voz: `narrador_roblox` = Santiago (stability 0,70, style 0), a su ritmo.
- Prueba: máximo 1 pieza cada 2 días, Instagram y TikTok 16:00, adicional a los 2 Shorts diarios. No concentrar todo en este estilo (Felipe 26/12): se comparan los tres por vistas.

## 6. Optimización por plataforma (YouTube Shorts / TikTok / Instagram Reels)
- Vertical 9:16, 1080×1920. YouTube Shorts (≤ 60-75 s según plataforma), Reels y TikTok con el mismo archivo; títulos cortos con la regla; hashtags de la tendencia en español y `#shorts`.
- TikTok premia permanencia: las versiones de historia > 60 s se prueban aparte de las de 15-30 s (dato de las fuentes de terceros: verificar con nuestras métricas antes de decidir).

## 7. Retención
- Bucle abierto desde la 1.ª frase (¿qué le pasa al que rompe la regla?); la excepción se retrasa hasta la 2.ª mitad; interrupción de expectativa en el ejemplo 3; "parte 2" solo si de verdad se hace.
- Ritmo constante sin relleno: si un tiempo no suma humor o sorpresa, se saca.

## 8. Referencias
- Correo de Felipe 25/12 (02:08 y 02:09 UTC): pedido del estilo + video de referencia (`v12044gd0000dcliuk7og65kulhjnp30.mp4`, 15,7 MB). NO se pudo bajar en la nube (Gmail MCP limita a 12 MB y la descarga por Composio está bloqueada por la red de esta sesión): su análisis cuadro por cuadro queda pendiente hasta tener el archivo (ver r021).
- Investigación web 25/12 (fuentes de terceros, ver `research/r021_estilo_roblox.md`): Know Your Meme, Clippie, Oakgen, Atlas Cloud, Virlo.
- Correo 25/12 06:51 UTC: voz distinta de las habituales, la más parecida a la de ese nicho, en ElevenLabs.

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
