#!/usr/bin/env python3
"""Genera skills/<estilo>/SKILL.md (una skill independiente por estilo de video).
Cada archivo lleva sus 8 secciones propias + el bloque COMUN (reglas que valen para todas, copiado
en cada una para que cada skill se pueda usar sola). Editar los textos acá y volver a correr:
    python skills/_generar.py
Orden de Felipe: correo 25/12 (skills por estilo)."""
import os, textwrap

AQUI = os.path.dirname(os.path.abspath(__file__))

COMUN = """\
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
"""

ESTILOS = {}

ESTILOS["roblox-in-this-town"] = dict(
    titulo="Roblox · \"In This Town\" / \"Huss Huss Huss\" (estilo nuevo, orden 25/12)",
    cuando="Short/Reel/TikTok de 15-75 s con estética de bloques tipo Roblox y la fórmula de la regla absurda del pueblo. Es un formato ADICIONAL: no reemplaza la estrategia actual (Felipe, 25/12). Se prueba en pequeño y se escala si los datos lo justifican.",
    identidad="""\
- Mundo de bloques de juguete: personajes de cajas (cabeza, torso, brazos y piernas como cubos) con cara de calcomanía 2D simple; casas de caja, árboles low-poly redondos, texturas planas, cámara casi fija, luz plana.
- Personaje principal único, cara neutra (el chiste es el tono inexpresivo). Cada video elige su propia ropa/colores (gorra, buzo); no se usa el avatar, logo ni assets de Roblox ni los de @larpniverse (regla 7): todo es diseño propio.
- Motor: `motor2d/` con cámara ORTOGRÁFICA. Excepción documentada: para ESTE estilo se permiten cajas con sombreado plano de 3 tonos fijos por cara (arriba claro, frente medio, costado oscuro), sin luces dinámicas, sin perspectiva y sin renders 3D de Blender; así se respeta el "no 3D" del 20/12 y se logra el look de bloques. Si el motor aún no lo tiene, queda como tarea de la orden C005.
- Paleta por video: 1 color dominante, 1 de apoyo, 1 acento; fondo de pueblo simple (cielo plano, 3 capas con paralaje). Nada de saturar la pantalla.""",
    guion="""\
- Estructura de 4 tiempos (fuentes de la tendencia: Clippie, Oakgen, Virlo; son herramientas de terceros, tomar como guía y no como dato): (1) REGLA absurda del pueblo ("En este pueblo…", 2-3 s); (2) ESCALADA con 3 ejemplos cada vez más raros (6-12 s); (3) EXCEPCIÓN con el "huss" de respiración y el "…excepto yo" (3-5 s); (4) REMATE o giro (2-4 s). Versión historia de 45-75 s con giro final y gancho de "parte 2" cuando sirva.
- Lo fijo es la frase de apertura, el look y el ritmo; lo que cambia es la regla. Cada video inventa su propia regla (original: no repetir la de otro creador).
- Todo es FICCIÓN o humor: se dice en la descripción. Si una escena afirma un dato real del mundo, lleva `fuente` y pasa verificación (regla 1). Sin burlas a personas reales ni a tragedias.
- Español neutro. Adaptación de la frase de apertura al español ("En este pueblo…") y probar variantes locales de la excepción; registrar cuál rinde mejor.""",
    hooks="""\
- El gancho ES la regla: la frase de apertura se oye Y se lee en el primer cuadro, sin intro ni logo. Cortar a la cara del personaje en "excepto yo".
- Tipos de gancho a evaluar por video (≥ 4): regla imposible, regla peligrosa, regla que rompe la física, regla social absurda, pregunta directa al espectador, cifra falsa-obvia que se desarma.
- Loop: el último cuadro vuelve al primero (la regla se repite o se invierte) para que el video se vea dos veces.""",
    edicion="""\
- Cortes duros cada 2-3 s (uno por ejemplo nuevo); corte seco en "excepto yo"; cierre en la cara del personaje.
- Subtítulos palabra por palabra, 1-3 palabras en pantalla, negrita con contorno (el "HUSS" cae en cada golpe de ritmo).
- Respiración "huss": efecto propio (respiración grabada/sintetizada de nuestra autoría o libre de derechos); no se usa el audio de otro creador ni la canción de la tendencia sin licencia (regla 7; la música comercial se descarta). Música de fondo propia o libre de derechos, baja bajo la voz; SFX con propósito.
- Primer cuadro = portada; miniatura con la cara del personaje y 2-3 palabras.""",
    produccion="""\
- Flujo estándar de la productora (banco → guion → verificación → storyboard + meta → pedido `jobs/produce/P###.json` → GATE → Buffer) con `"estilo_visual": "roblox"` y `"motor": "motor2d"` cuando el motor tenga el módulo `motor2d/web/estilos/roblox.js` (tarea C005). Mientras no exista, NO se publica en este estilo.
- Voz: perfil propio `narrador_roblox` en `pipeline/voice.json` (ver `research/r021_estilo_roblox.md`): voz joven, plana y tranquila, dicción inexpresiva; NO usa Marcos/Martin/Luca. Provisional hasta escuchar muestras; la fijó Jarvis sin intervención de Felipe.
- Idea/tendencia autónomas: el ciclo de tendencias (cada 2-5 días) busca qué reglas/formatos rinden y propone reglas nuevas al banco con `prioridad` según puntaje; Felipe no aporta ideas.
- Prueba controlada: máx. 1 pieza Roblox por día hasta tener ≥ 5 para comparar contra los Shorts normales (retención, vistas, compartidos).""",
    optimizacion="""\
- Vertical 9:16, 1080×1920. YouTube Shorts (≤ 60-75 s según plataforma), Reels y TikTok con el mismo archivo; títulos cortos con la regla; hashtags de la tendencia en español y `#shorts`.
- TikTok premia permanencia: las versiones de historia > 60 s se prueban aparte de las de 15-30 s (dato de las fuentes de terceros: verificar con nuestras métricas antes de decidir).""",
    retencion="""\
- Bucle abierto desde la 1.ª frase (¿qué le pasa al que rompe la regla?); la excepción se retrasa hasta la 2.ª mitad; interrupción de expectativa en el ejemplo 3; "parte 2" solo si de verdad se hace.
- Ritmo constante sin relleno: si un tiempo no suma humor o sorpresa, se saca.""",
    referencias="""\
- Correo de Felipe 25/12 (02:08 y 02:09 UTC): pedido del estilo + video de referencia (`v12044gd0000dcliuk7og65kulhjnp30.mp4`, 15,7 MB). NO se pudo bajar en la nube (Gmail MCP limita a 12 MB y la descarga por Composio está bloqueada por la red de esta sesión): su análisis cuadro por cuadro queda pendiente hasta tener el archivo (ver r021).
- Investigación web 25/12 (fuentes de terceros, ver `research/r021_estilo_roblox.md`): Know Your Meme, Clippie, Oakgen, Atlas Cloud, Virlo.
- Correo 25/12 06:51 UTC: voz distinta de las habituales, la más parecida a la de ese nicho, en ElevenLabs.""",
)

ESTILOS["short-datos-curiosos-cine"] = dict(
    titulo="Short de datos curiosos \"¿Por qué…?\" (estilo cine + motor 2D, serie principal)",
    cuando="2 Shorts por día (Reels/TikTok/YouTube Shorts, mismo video) de la serie de datos curiosos sobre cuerpo, hogar, autos, ciencia, dinero, etc.; 30-60 s con pregunta cotidiana.",
    identidad="""\
- `"estilo_visual": "cine"`: subtítulos chicos armados palabra por palabra con la clave en recuadro, gradación de cine, cortes limpios; temas `rayosx` para escenas "por dentro", `archivo` para momentos históricos, `ocaso` en la rotación, `neon` para dinero/comparaciones, rotación flat/stickman/noche (R03: no repetir tema del anterior).
- Motor 2D (`"motor": "motor2d"`, orden 20/12): cámara ortográfica, colores planos, capas con paralaje; PROHIBIDO perspectiva, luces 3D, renders 3D y bancos de imágenes.
- Personaje del canal a color (22/12): cuerpo y cara a color, remera, piel, pantalón y zapatillas; protagonista que varía por video; fondo limpio por defecto (escenario con objetos cada 4.ª escena); 1 dibujito animado propio por escena (`motor2d/web/animados.js`, campo `dibujo`) cuando se menciona algo que se mueve.
- Un protagonista grande por escena, pocas tarjetas; ilustraciones/stickers temáticos con razón de ser (`ilustraciones.py`).""",
    guion="""\
- ~30 s, gancho en el 1.er segundo, SENCILLO, y PREGUNTA final que invite a comentar. Curva gancho → pregunta → comparación → giro → remate.
- Tema elegido solo (sistema viral r020: 10 candidatas, puntaje 1-5 en curiosidad, atención, interés general, comentarios/compartidos, historia; gana la de mayor total); no repetir tema de los últimos 60 días (revisar `data/posts`).
- Cada dato con `fuente` y `"verificado": true` + bloque `verificacion` (Verificador); si no se puede verificar, no va.""",
    hooks="""\
- ≥ 4 ganchos de tipos distintos por pieza (pregunta, contradicción, cifra, amenaza/curiosidad, "nadie te dijo…"); el dato más fuerte en la 2.ª mitad; loop cuando el tema lo permite.""",
    edicion="""\
- Ritmo (`ritmo.py`), cámara viva con golpe de zoom en palabras clave y paralaje, subtítulos dinámicos con resaltador, SFX mínimos (impacto del gancho + ding ≤ cada 6 s).
- Voz Marcos (narrador general); temas argentinos Martin (`narrador_ar`). Cada voz a su ritmo (orden 24-25/12).""",
    produccion="""\
- Flujo estándar con `produce.py`; la limpieza de voz se integra antes del GATE; revisar `hoja_control` y `vista_movil`.
- Reparto por día: 1 Short por Buffer (19:30) y 1 por Windsor (12:30) según orden C002; cupo de ElevenLabs con reserva de Shorts.""",
    optimizacion="""\
- Mismo MP4 en las 3 plataformas; título como pregunta; leyenda con pregunta final; YouTube Short `type: short`, Instagram `type: reel` + `shouldShareToFeed`, TikTok con `isAiGenerated: true`.""",
    retencion="""\
- Revelaciones progresivas, interrupción de expectativa, dato fuerte en la 2.ª mitad, cierre que vuelve al principio (loop) y pregunta final para comentarios.""",
    referencias="""\
- r012 (edición dinámica), r013/r014 (estilo ATOM estudiado cuadro por cuadro; solo estilo, nada copiado), r016, r017, r019 (motor 2D), r020 (sistema viral), correos 12/12, 13/12, 14/12, 16/12, 18/12, 20/12, 21/12, 22/12.""",
)

ESTILOS["largo-explicativo"] = dict(
    titulo="Video largo / explicativo de YouTube",
    cuando="1 largo por semana (lunes 18:00); el jueves queda en pausa hasta que haya datos. Tema a elección del Director; los explicativos de 13:00 en adelante (hasta 20:00) son máx. 1 por semana.",
    identidad="""\
- Mismo lenguaje visual del canal (motor 2D, stickman a color, temas flat/stickman/noche/archivo/rayosx), 16:9; 6 escenas "de impacto" mínimo (gancho, re-ganchos, capítulos).
- Duración: largos entre 10:00 y 14:59 (600-899 s); explicativos `"tipo_largo": "explicativo"` de 780-1200 s (R02).""",
    guion="""\
- Estructura por capítulos con re-gancho cada 60-90 s, bucle abierto, cierre en bucle; guion dinámico con humor en el tono (no en los datos).
- Investigación más profunda y fuentes primarias; "cuanto más interesante, atractivo y detallado mejor" (04/12).""",
    hooks="""\
- Los primeros 5-15 s deciden; gancho visual + verbal, promesa concreta, cero introducción; re-ganchos que reabren la curiosidad en cada capítulo.""",
    edicion="""\
- Cambio visual cada ≤ 3 s, ilustraciones y stickers con propósito, subtítulos cine, SFX mínimos; voz del largo: LUCA (`el_luca`, `tPj27q4aRdkqwcZ2tKGY`) según orden 25/12, a su propio ritmo.""",
    produccion="""\
- Pedido con ≥ 48 h de anticipación (un hueco de largo en el calendario es un error a corregir en el mismo ciclo); producción puede tardar ~3 h en Actions; ElevenLabs solo con lo que sobra tras la reserva de Shorts (si no, Chatterbox con la misma voz).
- Miniatura propia SIEMPRE (nunca cuadro automático): `<ID>_mini.jpg` por Composio/Windsor tras la salida; etiquetas `meta.etiquetas`.""",
    optimizacion="""\
- YouTube `regularVideo`, `categoryId` de meta, `madeForKids: false`, `isAiGenerated: true`, descripción con capítulos (`yt-chapters`) y etiquetas; Shorts-tráiler opcionales del mismo tema (máx. 1 por día) con `largo_relacionado`.""",
    retencion="""\
- Capítulos con promesa, curva de intensidad, evitar caídas a mitad: el Analista revisa la retención por tipo de gancho y por minuto.""",
    referencias="""\
- r003 (duración), r005 (explicativos y gancho), r009, r015, r018 (miniaturas variadas), correos 02/12, 03/12, 04/12 00:55, 07/12, 13/12, 19/12, 22/12, 24-25/12.""",
)

ESTILOS["datos-argentinos"] = dict(
    titulo="Datos argentinos (categoría H, voz argentina Martin)",
    cuando="Aprox. 1 de cada 5 piezas, Shorts o largos; nunca dos largos seguidos de H. Comidas, asados, parrillas, economía, historia, inventos (truco, birome, Vucetich…).",
    identidad="""\
- Ilustraciones temáticas (mate, parrilla, yerba, carne, mapa), tema `archivo` para historia y `neon`/`flat` para economía; mismas reglas del motor 2D y del personaje a color.""",
    guion="""\
- Español neutro en el texto con sabor local en el tono; los datos con fuente verificable (INDEC, museos, archivos, prensa reconocida); sin estereotipos ni burlas.""",
    hooks="""\
- Preguntas de orgullo/curiosidad cotidiana ("¿Quién inventó…?", "¿Por qué en Argentina…?") con un dato inesperado en la 1.ª frase.""",
    edicion="""\
- Voz MARTIN (`el_martin`, `9FG0AH71kXEuvM9IJg7u`, cordobés joven) asignada por `assemble.py` si `categoría: "H"` o `"acento": "argentino"`; Juanchi como secundaria para diálogos; cada voz a su ritmo.""",
    produccion="""\
- Se mezcla con las demás series (H ≈ 1 de cada 5); banco `ideas/banco.json` desde I031; `serie` "datos" mezcla H con A-G.""",
    optimizacion="""\
- Mismos formatos que los Shorts de datos; leyenda con pregunta; no decir "historia completa en YouTube" si el largo es de otro tema (R15).""",
    retencion="""\
- Dato fuerte en la 2.ª mitad + remate compartible ("mandáselo a ese amigo que…"); loop cuando se pueda.""",
    referencias="""\
- Correos 04/12 01:21, 05/12 11:12, 16/12 20:20; `research/r005_*`.""",
)

ESTILOS["viral-autonomo"] = dict(
    titulo="Sistema viral autónomo (descubrimiento → guion ~30 s → investigación visual → producción → control)",
    cuando="Cada Short pasa por el sistema de 6 fases (21/12); el Short de mayor puntaje viral del banco tiene preferencia en el reparto.",
    identidad="""\
- Hereda la identidad visual del Short de datos curiosos; suma investigación visual USADA: ≥ 3 referencias con fuente y qué se toma (sin copiar) y un recurso por escena con motor2d.""",
    guion="""\
- `python pipeline/viral.py descubrir data/viral/<fecha>_descubrimiento.json --banco` → 10 candidatas con pregunta atractiva, puntaje 1-5 en 5 criterios, gana la de mayor total (entra al banco con `prioridad: viral`). Guion ~30 s: ENGANCHE (sin saludo), SENCILLO, PREGUNTA final.""",
    hooks="""\
- Los de r017 (6 principios); `meta.viral` obligatorio; si el dato no se puede verificar, se pasa a la siguiente del ranking.""",
    edicion="""\
- La del estilo Short de datos curiosos (cine + motor 2D).""",
    produccion="""\
- `python pipeline/viral.py check media/<ID>/meta.json` → `VIRAL OK`, más GUION OK y MINIATURA OK, antes de subir el pedido. Control con las 7 preguntas de Felipe; si alguna falla, corregir y reevaluar.""",
    optimizacion="""\
- Igual que el Short de datos; títulos con la pregunta; experimentar (no repetir fórmulas).""",
    retencion="""\
- `aprendizaje.py` compara `sistema_viral` y `pregunta_tipo`; conclusiones con ≥ 5 piezas por grupo.""",
    referencias="""\
- `research/r020_sistema_viral.md`, `research/r017_estrategia_viral.md`; correos 18/12 00:55 y 21/12 01:00.""",
)

ESTILOS["tema-neon-dinero"] = dict(
    titulo="Tema neón (dinero y comparaciones) — estilo @proyecto_atom adaptado",
    cuando="Piezas de economía, precios, comparaciones numéricas; cifras que brillan.",
    identidad="""\
- Tema `neon` (fondos oscuros, cifras luminosas, billetes/monedas/bancos/calculadoras como ilustraciones), stickman a color, cámara viva; solo ESTILO de ATOM (regla 7: nada de sus personajes, mascota, guiones, voz ni cierre "comentá Atom").""",
    guion="""\
- Cada cifra con `fuente` en pantalla; comparaciones visuales ("equivale a…") verificadas; experimentos mentales ("¿y si todos fuéramos millonarios?") explicados con rigor.""",
    hooks="""\
- Cifra shock + pregunta ("¿Sabés cuánto vale…?"); la escalada de números es el giro.""",
    edicion="""\
- Cifras que cuentan y brillan, golpes de zoom en la cifra clave, ding de palabra clave, paleta neón sin saturar.""",
    produccion="""\
- Flujo estándar; verificación obligatoria de cifras antes del pedido.""",
    optimizacion="""\
- Miniatura con número gigante o `versus`; composición distinta de las 2 anteriores.""",
    retencion="""\
- Dato más fuerte en la 2.ª mitad; comparación final que se pueda compartir.""",
    referencias="""\
- `research/r013_proyecto_atom.md`, correo 13/12 14:45.""",
)

ESTILOS["tema-archivo-historia"] = dict(
    titulo="Tema archivo / historia y rayos X (\"por dentro\")",
    cuando="Momentos históricos (`archivo`: papel sepia, polaroid, sello) y explicaciones de cómo funciona algo por dentro (`rayosx`).",
    identidad="""\
- `archivo`: papel sepia, fotos tipo polaroid dibujadas por nosotros (nunca fotos de bancos ni de personas reales sin licencia), sellos, mapas antiguos y monumentos como ilustraciones; `rayosx`: corte transversal plano con capas y flechas que se trazan, dibujos animados propios.""",
    guion="""\
- Fechas, nombres y cifras con fuente primaria o reconocida; cuidar el tono con tragedias (sin burlas).""",
    hooks="""\
- "¿Qué pasó realmente en…?" / "Mirá por dentro…"; el objeto o el momento protagonista desde el primer cuadro.""",
    edicion="""\
- Ritmo igual que los demás; transiciones limpias (sin whoosh), cámara que entra al objeto, cifras pegadas al objeto.""",
    produccion="""\
- Flujo estándar; los dibujos nuevos se agregan a la biblioteca de `motor2d/assets/` y a `ilustraciones.py`.""",
    optimizacion="""\
- Miniatura `archivo` (papel + polaroid + sello) para historia; evitar repetir esquema.""",
    retencion="""\
- Misterio inicial ("hay algo que no te contaron") y revelaciones por capas.""",
    referencias="""\
- r014 (estilo cine/ATOM), r006 (Blender), r019; correos 14/12, 20/12, 22/12.""",
)

ESTILOS["miniaturas-y-portadas"] = dict(
    titulo="Miniaturas y portadas (acompañan a todos los estilos)",
    cuando="Toda pieza: la portada son los primeros 2 cuadros del MP4 y los largos de YouTube suben `<ID>_mini.jpg`.",
    identidad="""\
- Una sola idea, un protagonista, 2-3 palabras (máx. 4) que no copian el título, un elemento que destaca; composiciones: heroe, personaje, numero, versus, flecha, zoom + titular, centro, reaccion, diagonal, archivo; fondos con `patron` (rayos, puntos, cuadrícula, ondas, liso, papel); expresiones incl. `cansado`.""",
    guion="""\
- `meta.miniatura` con `idea` elegida tras leer el guion completo, `referencias` de 5-10 miniaturas exitosas del nicho (qué recurso se toma, sin copiar).""",
    hooks="""\
- La miniatura es el primer gancho: emoción clara, contraste, contorno, sombra, profundidad y legible en el celular.""",
    edicion="""\
- `render/src/Miniatura.jsx`; el personaje de la portada varía solo (peinado, piel, anteojos) salvo que se fije.""",
    produccion="""\
- `miniatura_check.py meta media/<ID>/meta.json` → MINIATURA OK: FALLA si repite la composición de las 2 anteriores, la paleta de la anterior o si > 2 de cada 4 usan el esquema clásico texto + protagonista.""",
    optimizacion="""\
- Vista en celular `vista_movil` junto a `hoja_control`; `thumbnailOffset: 0` en Instagram y TikTok; YouTube por Composio `YOUTUBE_UPDATE_THUMBNAIL` (respaldo Windsor).""",
    retencion="""\
- Variación constante contra la "repetitividad" (YouTube no monetiza canales repetitivos, correo 19/12).""",
    referencias="""\
- r004, r010, r015, r018; correos 03/12 20:43, 10/12 18:00, 16/12 20:16, 19/12 19:25.""",
)

SECCIONES = [("identidad", "1. Identidad visual"), ("guion", "2. Guion y narrativa"), ("hooks", "3. Hooks"),
             ("edicion", "4. Edición (ritmo, transiciones, cortes, efectos, subtítulos, música, SFX, voz)"),
             ("produccion", "5. Producción (herramientas, proceso, recursos)"),
             ("optimizacion", "6. Optimización por plataforma (YouTube Shorts / TikTok / Instagram Reels)"),
             ("retencion", "7. Retención"), ("referencias", "8. Referencias")]


def main():
    indice = []
    for slug, e in ESTILOS.items():
        d = os.path.join(AQUI, slug)
        os.makedirs(d, exist_ok=True)
        desc = (e["titulo"] + ". Usar cuando: " + e["cuando"]).replace("\n", " ")
        out = ["---", "name: %s" % slug, "description: %s" % desc[:900], "---", "", "# %s" % e["titulo"], "",
               "**Cuándo se usa:** %s" % e["cuando"], ""]
        for k, t in SECCIONES:
            out += ["## " + t, e[k].strip(), ""]
        out += [COMUN]
        with open(os.path.join(d, "SKILL.md"), "w", encoding="utf-8") as f:
            f.write("\n".join(out))
        indice.append("- `%s/` — %s" % (slug, e["titulo"]))
    with open(os.path.join(AQUI, "README.md"), "w", encoding="utf-8") as f:
        f.write(textwrap.dedent("""\
        # Skills de la productora (una por estilo de video)

        Orden de Felipe, correo 25/12: una skill independiente y especializada por CADA estilo, con identidad visual, guion,
        hooks, edición, producción, optimización por plataforma, retención y referencias.

        Cómo se usa: al producir una pieza, identificar su estilo (campo `estilo_visual`/`tema`/serie del storyboard o de la idea)
        y leer su `skills/<estilo>/SKILL.md` ANTES de escribir el guion. Si aparece un estilo nuevo: agregarlo a `ESTILOS` en
        `skills/_generar.py`, correr `python skills/_generar.py` y registrar la orden en CLAUDE.md. Estas skills son parte del
        repo (no se instalan en la cuenta de Claude de Felipe).

        Estilos:
        """) + "\n".join(indice) + "\n")
    print("OK", len(ESTILOS), "skills")


if __name__ == "__main__":
    main()
