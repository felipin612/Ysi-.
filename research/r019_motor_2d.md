# r019 · Motor 2D propio: Blender + Three.js + Node.js (orden de Felipe, chat 20/12/2026 ~16:10 ART)

> Felipe: "cada vez que Jarvis produzca el video completo, con la voz, estilo, personajes, historia, etc, lo cual ya tiene todo, va a hacer el video en sí con estas 3 utilidades (blender, three js y node js) para hacer el video EN 2D, NO EN 3D. […] pasale la idea completa al encargado de la PRODUCCIÓN DIARIA."

Destinatario: ciclo **Producción diaria** (Director) + Especialista en animación (`animacion`), Motion (`motion`), Editor (`editor`), Automatizaciones (`automatizaciones`) y Calidad (`calidad`).

---

## 1. Qué cambia y qué no

**Cambia solo la etapa de IMAGEN (el render).** Hoy: `render/render.mjs` (Remotion/React) + fondos 3D de Blender (`pipeline/blender3d.py`). Desde esta orden: un motor propio, `motor2d/`, que dibuja todo el video en **2D** con tres piezas:

| Herramienta | Papel en el motor 2D |
|---|---|
| **Blender** (`bpy`, ya cacheado en Actions) | Fábrica de ARTE 2D: fondos por capas, escenarios y objetos complejos, renderizados con **cámara ortográfica y colores planos** (nunca perspectiva ni luz 3D). Se guardan como PNG con transparencia en una biblioteca propia que crece cada semana. |
| **Three.js** | Motor de ESCENA 2D: una página que, con el storyboard ya cronometrado, dibuja cualquier instante `renderAt(t)` con **cámara ortográfica**, materiales planos, personaje con esqueleto 2D, objetos, efectos, cámara viva, subtítulos y textos. |
| **Node.js** | DIRECTOR de render: levanta la página en Chrome sin pantalla (Playwright), la avanza cuadro a cuadro (30 fps), entrega los cuadros a ffmpeg y monta la voz y la música. Misma interfaz que el render actual. |

**No cambia nada de lo demás** (todo lo que "ya tiene" la productora): banco de ideas, guion dinámico + estrategia viral + `guion_check.py`, verificación de datos, voces (Marcos / Martin, conector de ElevenLabs, `tts.py`), `ritmo.py` (acentos y golpes), `ilustraciones.py` (qué sticker y cuándo), portada y miniaturas (por ahora), masterizado, limpieza de voz, `capa_sfx.py`, GATE, hoja de control, publicación en Buffer/Composio/Windsor. El storyboard sigue con el mismo formato (`pipeline/SCHEMA.md`).

**Reemplaza** la orden del 05/12 ("todo storyboard nuevo usa escenas 3D", `fondo3d`/`escena3d`): en las piezas que salen con el motor 2D **no se usan escenas ni fondos 3D**. Blender sigue siendo herramienta principal, pero para hacer arte 2D.

## 2. Por qué (contexto del 20/12)

En el chat del 20/12 Felipe probó y descartó: bancos de ilustraciones gratis (unDraw, Storyset, Kenney, Fluent Emoji…), porque se ven genéricos, no combinan entre sí y no llaman la atención; y el estilo de dibujo a mano/doodle, porque se ve "vacío o mal dibujado". Después vio un prototipo hecho con Blender, Three.js y Node.js (escena "¿Y si la Luna desapareciera?", archivos en `motor2d/referencia_20-12/`) y eligió esas tres herramientas. Pero el video tiene que ser **2D**. Conclusión: **todo el arte del canal sale de código y de Blender propios**, con una sola identidad. Nada de bancos de imágenes.

## 3. Biblia de estilo 2D (cómo se tiene que ver)

- **Plano de verdad:** cámara ortográfica, sin perspectiva, sin luces ni sombreado 3D, sin reflejos. La profundidad sale de **capas planas con paralaje** (3 a 5 capas: cielo/fondo lejano, fondo medio, suelo/escenario, personaje y objetos, primer plano). Sombras = formas planas de un tono más oscuro (cel shading de 2 tonos como máximo).
- **Contorno:** negro tinta `#151515`, 6–8 px a 1080 px de ancho en personaje y protagonistas, 3–4 px en objetos secundarios, fondos sin contorno o muy fino. Puntas y uniones redondeadas.
- **Paletas:** una por tema (`flat`, `stickman`, `noche`, `neon`, `ocaso`, `rayosx`, `archivo`). Fuente única: `render/src/themes.js` (no duplicar colores: el motor la lee o la convierte a JSON). 1 color dominante, 1 de apoyo y 1 acento fuerte por escena.
- **Tipografía:** cifras y títulos grandes en **Anton** (OFL, gratis; se guarda en `brand/fuentes/`); los subtítulos siguen las reglas del estilo "cine" y de la edición dinámica (palabra que suena iluminada, clave en recuadro o resaltador).
- **Personaje del canal (stickman 2D):** cabeza redonda grande color crema con contorno, ojos ovalados negros con brillo blanco, mejillas rosadas, boca que hace lip-sync con `palabras`, cuerpo y miembros de trazo negro grueso con punta redonda, manos y pies redondeados, y un accesorio de color propio de cada video (bufanda, gorra, anteojos, peinado, ropa). Se mantiene la variación por video que ya existe (`semilla_personaje`, `forma`, `tono`, `peinado`, `anteojos`). Referencia de cara y proporciones: prototipo del 20/12 (cabeza de unos 0,9 del alto del torso).
- **Esqueleto 2D:** cadera, columna, cuello, cabeza, hombros, codos, manos, rodillas y pies, con IK de 2 huesos para brazos y piernas. Poses: las de hoy (`camina`, `corre`, `señala`, `explica`, `sostiene`, `piensa`) más reacciones (`sorpresa`, `susto`, `festejo`, `duda`). Vida mínima en todo momento: respiración, parpadeo cada 2–4 s, peso que pasa de pierna a pierna, gestos de brazos mientras habla. Animación con anticipación, exceso y asentamiento (easing back/cubic) y squash & stretch en saltos y golpes.
- **Efectos 2D propios:** grietas que se dibujan, objetos que se rompen en polígonos planos, partículas y rocas planas, destellos, líneas de velocidad, ondas de choque, humo plano, cifras que cuentan, flechas que se trazan, mapas planos (Natural Earth es de dominio público si hace falta un contorno de país).
- **Cámara viva** (mismas reglas que hoy): golpe de zoom en las palabras clave, encuadre nuevo cada 2–3 s en Shorts, sacudida en el impacto, paralaje entre capas. Nada importante se corta en 9:16.
- **Prohibido en piezas nuevas:** PerspectiveCamera, luces, MeshStandard/Toon con sombreado 3D, renders 3D de Blender, imágenes de bancos, personajes o escenas de otros creadores (regla 7; ATOM incluido).

## 4. Arquitectura en el repo

```
motor2d/
  package.json            three, playwright-core (sin descargar navegador: usa google-chrome del runner, CHROME_BIN)
  render.mjs              MISMA interfaz que render/render.mjs:
                          node motor2d/render.mjs <storyboard.json> <salida.mp4> [--still=png@segundo]
  web/index.html          página del motor (importmap → three local, Anton local)
  web/motor.js            escena ortográfica, capas, cámara viva, renderAt(t) determinista
  web/personaje.js        stickman 2D con esqueleto, poses, lip-sync, variaciones
  web/escenas/*.js        un módulo por "tipo" de escena del SCHEMA (gancho, personaje, dato, barras, lista,
                          comparacion, iconos, dialogo, mapa, linea_tiempo, cita, cierre…)
  web/dibujos/            ilustraciones e íconos: los SVG de render/src/Ilustraciones.jsx e Iconos.jsx portados
                          a SVG sueltos y cargados con SVGLoader → ShapeGeometry (mismos nombres que usa ilustraciones.py)
  web/subtitulos.js       subtítulos dinámicos/cine como overlay HTML (lo captura el navegador)
  blender/arte2d.py       genera el arte 2D con bpy: cámara ORTHO, materiales Emission planos, contorno Freestyle
                          o Grease Pencil, salida PNG con alfa por capa
  assets/                 biblioteca de arte propia (fondos por capas por escenario y tema, props), versionada
  pruebas/                storyboards de prueba (luna_2d.json y uno por tipo de escena)
  referencia_20-12/       prototipo del 20/12 (3D: sirve de base técnica, NO de estilo final)
```

Detalles técnicos que ya están probados en el prototipo (`referencia_20-12/filmar.mjs`):
- Chrome sin pantalla con `--use-angle=swiftshader --enable-unsafe-swiftshader` (WebGL por software, sin GPU).
- Página en modo filmación con `?film=1`: sin `requestAnimationFrame`, el motor expone `window.renderAt(t)` y `window.DURACION`, y Node pide cada cuadro. **Determinista:** nada de `Math.random()` sin semilla ni `Date.now()`; misma entrada = mismo video.
- `preserveDrawingBuffer: true` y captura JPEG por cuadro. Medido el 20/12: **180 cuadros 1080×1920 en 48 s** (≈ 0,27 s por cuadro con 2 núcleos) → Short de 45 s ≈ 6–7 min; largo de 12 min ≈ 1 h 40 min (entra en el tope de Actions; si un largo se pasa, filmar en 2 páginas en paralelo por rangos de tiempo y concatenar).
- Mejor que guardar miles de JPG: enviarlos por `image2pipe` a ffmpeg (H.264, `-preset veryfast`, CRF 20, yuv420p, 30 fps, 1080×1920 o 1920×1080).
- **Audio:** el motor monta la voz de cada escena (`s.audio`) en su desfase y la música (`sb.musica`) con ducking, con los mismos volúmenes que usa hoy `render/src/Video.jsx`. Los SFX NO van aquí: los sigue poniendo `capa_sfx.py` después de limpiar la voz.
- Fuentes: Anton desde `brand/fuentes/` (el runner no tiene internet garantizado para Google Fonts; bloquear esas peticiones como hace el prototipo).

## 5. Conexión con `produce.py` y `produce.yml`

- Elegir motor por pieza: `"motor": "motor2d"` en el storyboard (o variable `MOTOR=motor2d` para todo el ciclo). Con `motor2d`, `produce.py` llama a `motor2d/render.mjs` en vez de `render/render.mjs` y **no** corre `fondos_3d`. Todo lo de antes y después (voz, ritmo, ilustraciones, portada, masterizado, limpieza, SFX, GATE, release) sigue igual.
- **Respaldo:** si `motor2d/render.mjs` falla, se reintenta 1 vez; si vuelve a fallar, esa pieza se renderiza con Remotion, se registra un evento `aviso` y va al informe. Nunca se pierde un Short del calendario por el motor nuevo.
- `produce.yml`: agregar `cd motor2d && npm ci` (sin `playwright install`; usar `CHROME_BIN=/usr/bin/google-chrome`, que ya trae el runner de Ubuntu) y `fonts`/Anton. `bpy` ya está en caché (`~/bpy`) para `arte2d.py`.
- Hoja de control y vista móvil: salen del MP4 como siempre (no cambian).
- Portada/miniatura: en las fases 1–2 sigue `render/src/Miniatura.jsx` (para no romper `miniatura_check.py` ni la orden de miniaturas variadas del 19/12). En la fase 3 la portada se dibuja con el motor 2D (mismas reglas de composición, paleta y patrón variados).

## 6. Plan por fases (cada fase termina cuando pasa sus criterios, no por fecha)

**Fase 0 · Base (próximo ciclo de Producción):**
1. Crear `motor2d/` con la estructura de arriba, `render.mjs` funcionando de punta a punta y la escena de prueba **"¿Y si la Luna desapareciera?" rehecha en 2D** (`pruebas/luna_2d.json`): misma historia que el prototipo (Luna entera → grietas → estalla → el personaje salta del susto), cámara ortográfica, capas, stickman 2D.
2. Workflow `motor2d_prueba.yml` (solo `workflow_dispatch`): renderiza un storyboard de `motor2d/pruebas/` y lo sube como release `motor2d-prueba` (MP4 + 6 fotogramas).
3. Mandarle a Felipe por correo (asunto `¿Y SI...? | MOTOR 2D: primera prueba`) el enlace al MP4 y los fotogramas, con qué está hecho y qué falta.

**Fase 1 · Short piloto:** los tipos de escena que usan los Shorts, esqueleto con todas las poses, lip-sync, subtítulos cine + golpes de `ritmo.py`, stickers en el instante que marca `ilustraciones.py` y 2 escenarios por tema hechos con Blender. Se produce **el mismo storyboard** de un Short real con los dos motores y se comparan (no se publican los dos). Criterios: GATE PASS, `hoja_control` sin textos cortados ni superpuestos, `meta.control_calidad` con las 7 preguntas en sí, nada vacío (escenario + personaje u objeto en cada escena), cambio visual cada 2–3 s y render de un Short ≤ 15 min en Actions. Si pasa, ese Short sale con el motor 2D.

**Fase 2 · Todos los Shorts nuevos** con `"motor": "motor2d"`. Remotion queda solo de respaldo automático. El Especialista en animación agrega cada semana al menos 3 dibujos u objetos nuevos, 1 escenario nuevo (por capas) y 1 efecto o pose nueva, para que no se repita siempre lo mismo.

**Fase 3 · Largos y portadas** con el motor 2D (incluye filmación en paralelo si hace falta para el tope de Actions) y portada/miniatura propias del motor.

## 7. Reglas que siguen mandando

Costo cero (todo libre: Blender, Three.js, Playwright, ffmpeg; nada de créditos de Higgsfield/TryBloom para el arte), sin claves en el repo, GATE PASS antes de publicar, no inventar datos (una cifra animada lleva su `fuente` igual que hoy), no copiar a otros creadores, miniaturas variadas, máximo 2 reintentos, y honestidad en el informe (no decir "motor 2D listo" sin el MP4 de prueba revisado).

## 8. Quién hace qué

- **Director (ciclo de Producción):** prioriza la fase en curso dentro de cada ciclo **sin descuidar los 2 Shorts diarios**, decide cuándo una fase está cumplida y lo cuenta en el informe.
- **Especialista en animación (`animacion`) + Motion (`motion`):** motor, esqueleto, poses, efectos, `arte2d.py` y la biblioteca semanal de arte.
- **Automatizaciones + Editor:** `produce.py`/`produce.yml`, respaldo a Remotion, filmación en paralelo y tiempos de Actions.
- **Calidad:** comparación lado a lado de la fase 1 y hoja de control de cada pieza.
- **Guionista / Director creativo:** escriben igual que hoy; pueden pedir poses y efectos nuevos (`"pose": "susto"`, `"efecto": "romper"`) que el motor va sumando. Si piden algo que el motor todavía no tiene, se usa lo más cercano y se anota como pendiente para Animación.


## Ajustes por correo de Felipe (22/12 14:01 ART)
1. Personaje A COLOR como los originales del canal: remera de color con "?", brazos y manos de piel, pantalón azul oscuro, zapatillas blancas, contorno de tinta y halo claro (`motor2d/web/personaje.js`). Se quita la bufanda.
2. Dibujitos que se mencionan: `motor2d/web/animados.js` suma dibujos ANIMADOS propios para cosas que se mueven (`diafragma` se contrae y relaja; `corazon` late). Se piden en la escena con `"dibujo": {"tipo": "diafragma", "en": 0.5}` (opcional x, y, tam). Regla para el Guionista: si la narración menciona algo con movimiento propio que no está entre los 113 íconos, hacer el dibujo (en `animados.js` o en `herramientas_iconos.mjs`) y pedirlo en la escena; no llenar.
3. Fondo limpio: por defecto solo cielo y suelo; el escenario con objetos aparece cada 4.ª escena o con `"escenario_marca": true`; 1 dibujito por escena (`dibujos_max`).
4. Voz: S051 usa ElevenLabs (conector, Marcos, 12 frases en `media/S051/voz_el`), 0 créditos en esta repetición.
