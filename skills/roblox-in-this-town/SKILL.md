---
name: roblox-in-this-town
description: Roblox · "In This Town" / "Huss Huss Huss" (estilo nuevo, orden 25/12). Usar cuando: Short/Reel/TikTok de 15-75 s con estética de bloques tipo Roblox y la fórmula de la regla absurda del pueblo. Es un formato ADICIONAL: no reemplaza la estrategia actual (Felipe, 25/12). Se prueba en pequeño y se escala si los datos lo justifican.
---

# Roblox · "In This Town" / "Huss Huss Huss" (estilo nuevo, orden 25/12)

**Cuándo se usa:** Short/Reel/TikTok de 15-75 s con estética de bloques tipo Roblox y la fórmula de la regla absurda del pueblo. Es un formato ADICIONAL: no reemplaza la estrategia actual (Felipe, 25/12). Se prueba en pequeño y se escala si los datos lo justifican.

## 1. Identidad visual
- Mundo de bloques de juguete: personajes de cajas (cabeza, torso, brazos y piernas como cubos) con cara de calcomanía 2D simple; casas de caja, árboles low-poly redondos, texturas planas, cámara casi fija, luz plana.
- Personaje principal único, cara neutra (el chiste es el tono inexpresivo). Cada video elige su propia ropa/colores (gorra, buzo); no se usa el avatar, logo ni assets de Roblox ni los de @larpniverse (regla 7): todo es diseño propio.
- Motor: `motor2d/` con cámara ORTOGRÁFICA. Excepción documentada: para ESTE estilo se permiten cajas con sombreado plano de 3 tonos fijos por cara (arriba claro, frente medio, costado oscuro), sin luces dinámicas, sin perspectiva y sin renders 3D de Blender; así se respeta el "no 3D" del 20/12 y se logra el look de bloques. Si el motor aún no lo tiene, queda como tarea de la orden C005.
- Paleta por video: 1 color dominante, 1 de apoyo, 1 acento; fondo de pueblo simple (cielo plano, 3 capas con paralaje). Nada de saturar la pantalla.

## 2. Guion y narrativa
- Estructura de 4 tiempos (fuentes de la tendencia: Clippie, Oakgen, Virlo; son herramientas de terceros, tomar como guía y no como dato): (1) REGLA absurda del pueblo ("En este pueblo…", 2-3 s); (2) ESCALADA con 3 ejemplos cada vez más raros (6-12 s); (3) EXCEPCIÓN con el "huss" de respiración y el "…excepto yo" (3-5 s); (4) REMATE o giro (2-4 s). Versión historia de 45-75 s con giro final y gancho de "parte 2" cuando sirva.
- Lo fijo es la frase de apertura, el look y el ritmo; lo que cambia es la regla. Cada video inventa su propia regla (original: no repetir la de otro creador).
- Todo es FICCIÓN o humor: se dice en la descripción. Si una escena afirma un dato real del mundo, lleva `fuente` y pasa verificación (regla 1). Sin burlas a personas reales ni a tragedias.
- Español neutro. Adaptación de la frase de apertura al español ("En este pueblo…") y probar variantes locales de la excepción; registrar cuál rinde mejor.

## 3. Hooks
- El gancho ES la regla: la frase de apertura se oye Y se lee en el primer cuadro, sin intro ni logo. Cortar a la cara del personaje en "excepto yo".
- Tipos de gancho a evaluar por video (≥ 4): regla imposible, regla peligrosa, regla que rompe la física, regla social absurda, pregunta directa al espectador, cifra falsa-obvia que se desarma.
- Loop: el último cuadro vuelve al primero (la regla se repite o se invierte) para que el video se vea dos veces.

## 4. Edición (ritmo, transiciones, cortes, efectos, subtítulos, música, SFX, voz)
- Cortes duros cada 2-3 s (uno por ejemplo nuevo); corte seco en "excepto yo"; cierre en la cara del personaje.
- Subtítulos palabra por palabra, 1-3 palabras en pantalla, negrita con contorno (el "HUSS" cae en cada golpe de ritmo).
- Respiración "huss": efecto propio (respiración grabada/sintetizada de nuestra autoría o libre de derechos); no se usa el audio de otro creador ni la canción de la tendencia sin licencia (regla 7; la música comercial se descarta). Música de fondo propia o libre de derechos, baja bajo la voz; SFX con propósito.
- Primer cuadro = portada; miniatura con la cara del personaje y 2-3 palabras.

## 5. Producción (herramientas, proceso, recursos)
- Flujo estándar de la productora (banco → guion → verificación → storyboard + meta → pedido `jobs/produce/P###.json` → GATE → Buffer) con `"estilo_visual": "roblox"` y `"motor": "motor2d"` cuando el motor tenga el módulo `motor2d/web/estilos/roblox.js` (tarea C005). Mientras no exista, NO se publica en este estilo.
- Voz: perfil propio `narrador_roblox` en `pipeline/voice.json` (ver `research/r021_estilo_roblox.md`): voz joven, plana y tranquila, dicción inexpresiva; NO usa Marcos/Martin/Luca. Provisional hasta escuchar muestras; la fijó Jarvis sin intervención de Felipe.
- Idea/tendencia autónomas: el ciclo de tendencias (cada 2-5 días) busca qué reglas/formatos rinden y propone reglas nuevas al banco con `prioridad` según puntaje; Felipe no aporta ideas.
- Prueba controlada: máx. 1 pieza Roblox por día hasta tener ≥ 5 para comparar contra los Shorts normales (retención, vistas, compartidos).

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
