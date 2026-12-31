---
name: short-datos-curiosos-cine
description: Short de datos curiosos "¿Por qué…?" (estilo cine + motor 2D, serie principal). Usar cuando: 2 Shorts por día (Reels/TikTok/YouTube Shorts, mismo video) de la serie de datos curiosos sobre cuerpo, hogar, autos, ciencia, dinero, etc.; 30-60 s con pregunta cotidiana.
---

# Short de datos curiosos "¿Por qué…?" (estilo cine + motor 2D, serie principal)

**Cuándo se usa:** 2 Shorts por día (Reels/TikTok/YouTube Shorts, mismo video) de la serie de datos curiosos sobre cuerpo, hogar, autos, ciencia, dinero, etc.; 30-60 s con pregunta cotidiana.

## 1. Identidad visual
- `"estilo_visual": "cine"`: subtítulos chicos armados palabra por palabra con la clave en recuadro, gradación de cine, cortes limpios; temas `rayosx` para escenas "por dentro", `archivo` para momentos históricos, `ocaso` en la rotación, `neon` para dinero/comparaciones, rotación flat/stickman/noche (R03: no repetir tema del anterior).
- Motor 2D (`"motor": "motor2d"`, orden 20/12): cámara ortográfica, colores planos, capas con paralaje; PROHIBIDO perspectiva, luces 3D, renders 3D y bancos de imágenes.
- Personaje del canal a color (22/12): cuerpo y cara a color, remera, piel, pantalón y zapatillas; protagonista que varía por video; fondo limpio por defecto (escenario con objetos cada 4.ª escena); 1 dibujito animado propio por escena (`motor2d/web/animados.js`, campo `dibujo`) cuando se menciona algo que se mueve.
- Un protagonista grande por escena, pocas tarjetas; ilustraciones/stickers temáticos con razón de ser (`ilustraciones.py`).

## 2. Guion y narrativa
- ~30 s, gancho en el 1.er segundo, SENCILLO, y PREGUNTA final que invite a comentar. Curva gancho → pregunta → comparación → giro → remate.
- Tema elegido solo (sistema viral r020: 10 candidatas, puntaje 1-5 en curiosidad, atención, interés general, comentarios/compartidos, historia; gana la de mayor total); no repetir tema de los últimos 60 días (revisar `data/posts`).
- Cada dato con `fuente` y `"verificado": true` + bloque `verificacion` (Verificador); si no se puede verificar, no va.

## 3. Hooks
- ≥ 4 ganchos de tipos distintos por pieza (pregunta, contradicción, cifra, amenaza/curiosidad, "nadie te dijo…"); el dato más fuerte en la 2.ª mitad; loop cuando el tema lo permite.

## 4. Edición (ritmo, transiciones, cortes, efectos, subtítulos, música, SFX, voz)
- Ritmo (`ritmo.py`), cámara viva con golpe de zoom en palabras clave y paralaje, subtítulos dinámicos con resaltador, SFX mínimos (impacto del gancho + ding ≤ cada 6 s).
- Voz Marcos (narrador general); temas argentinos Martin (`narrador_ar`). Cada voz a su ritmo (orden 24-25/12).

## 5. Producción (herramientas, proceso, recursos)
- Flujo estándar con `produce.py`; la limpieza de voz se integra antes del GATE; revisar `hoja_control` y `vista_movil`.
- Reparto por día: 1 Short por Buffer (19:30) y 1 por Windsor (12:30) según orden C002; cupo de ElevenLabs con reserva de Shorts.

## 6. Optimización por plataforma (YouTube Shorts / TikTok / Instagram Reels)
- Mismo MP4 en las 3 plataformas; título como pregunta; leyenda con pregunta final; YouTube Short `type: short`, Instagram `type: reel` + `shouldShareToFeed`, TikTok con `isAiGenerated: true`.

## 7. Retención
- Revelaciones progresivas, interrupción de expectativa, dato fuerte en la 2.ª mitad, cierre que vuelve al principio (loop) y pregunta final para comentarios.

## 8. Referencias
- r012 (edición dinámica), r013/r014 (estilo ATOM estudiado cuadro por cuadro; solo estilo, nada copiado), r016, r017, r019 (motor 2D), r020 (sistema viral), correos 12/12, 13/12, 14/12, 16/12, 18/12, 20/12, 21/12, 22/12.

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
