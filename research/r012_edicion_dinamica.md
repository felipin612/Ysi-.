# r012 · Edición dinámica: ritmo, subtítulos, SFX y gancho visual (13/12/2026)

**Origen:** correo de Felipe del 12/12 20:56 ART ("quiero que los videos sean muchísimo más dinámicos, entretenidos y visuales… ritmo x1000 más rápido… investigá modas nuevas, tendencias, estilos en tendencia… usalos como guía, no hagas un copy paste").
**Responsables:** Director (Jarvis), Editor, Especialista en animación.

## 1. Qué encontramos (tendencias 2025–2026)
Aviso de calidad: casi todas las cifras vienen de blogs de empresas de herramientas de edición; las que la página no respalda con fuente quedan marcadas (s/f). La única fuente oficial (ayuda de YouTube) no da umbrales.

**Ritmo**
- Shorts: los que mejor funcionan cortan en promedio cada 2–4 s; los narrativos, un plano cada 5–7 s (s/f). https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention
- Explicativo estilo Vox: un gráfico o mapa cada 8–10 s, golpes de 2–3 s con una sola idea visual. "Brainrot" (corte cada 0,6–0,8 s) no sirve para nuestro formato. https://www.opus.pro/blog/editing-aesthetics-dominating-short-form-2026 · https://www.kapwing.com/resources/how-to-make-informational-videos-like-vox/
- Largos: cambio visual cada 10–20 s en los primeros 3 min y cada 25–40 s después; nunca un plano estático de más de 40 s; re-gancho cada ~2 min. https://air.io/en/youtube-hacks/advanced-retention-editing-cutting-patterns-that-keep-viewers-past-minute-8
- Punch-in de 110–120 % como máximo; crash zoom sincronizado con un sonido. https://www.nikon.co.uk/en_GB/learn-and-explore/magazine/tips-and-tricks/cut-to-the-chase-10-tricks-to-add-pace-and-energy-to-your-edits
- Los zooms al azar o en todos lados "se sienten amateurs": van en los momentos clave. https://www.opus.pro/blog/best-auto-zoom-in-tools

**Subtítulos**
- 80,2 % de 13,5 M de clips llevan subtítulos y 78,6 % animados: hoy son lo mínimo. Recomiendan 1–2 palabras por golpe, palabra clave resaltada en sincronía; la interfaz tapa ~15 % de abajo. https://www.opus.pro/blog/video-editing-tips
- 1–3 palabras por pantalla (3–5 en educativos), tercio medio-inferior, lejos de los botones de la derecha; blanco con contorno; entrada por escala/rebote; evitar parpadeo y giro (s/f). https://blitzcutai.com/blog/tiktok-caption-trends-2026
- Estilo "Hormozi" (palabra clave que cambia de color/tamaño con pop): https://www.submagic.co/blog/how-to-make-alex-hormozi-captions — pero el amarillo/verde con efecto en cada movimiento ya se asocia a "gurú de marketing" y cansa; sigue funcionando la versión limpia con la palabra clave en el color de la marca. https://joyspace.ai/hormozi-editing-style-2026-analysis

**SFX**
- Niveles: diálogo −18 a −9 dB, efectos −10 a −20 dB, música debajo de la voz −30 a −35 dB. https://www.epidemicsound.com/blog/audio-mixing-for-video
- Efectos "muy juntos" pero creíbles y sutiles; evitar sonidos de caricatura. https://www.descript.com/blog/article/how-to-sound-design-a-youtube-video
- Pop/ding para elementos que aparecen; "menos es más". https://uppbeat.io/blog/sound-effects-guide/

**Gancho (0–3 s)**
- YouTube Studio mide qué porcentaje "se quedó a mirar" vs. deslizó (sin umbrales). https://support.google.com/youtube/answer/12220281?hl=en · https://vidiq.com/blog/post/youtube-shorts-algorithm/
- Técnicas: arrancar en plena acción, zoom rápido o cambio brusco, texto corto de alto contraste ≥ 2 s, gancho dicho en 2–2,5 s (s/f). https://www.opus.pro/blog/youtube-shorts-hook-formulas

**Recursos visuales**
- B-roll en apenas 6 % de los clips; las introducciones "matan" el tiempo de visualización. https://www.opus.pro/blog/video-editing-tips
- Explicativos: flechas y subrayados que se dibujan solos, paleta limitada con acento, una idea por golpe. https://www.kapwing.com/resources/how-to-make-informational-videos-like-vox/

## 2. Qué aplicamos (13/12, todo con costo cero)
| Pedido de Felipe | Qué se hizo | Dónde |
|---|---|---|
| 1. Ritmo, zooms, cambio cada 2–3 s | `ritmo.py` calcula acentos desde los tiempos reales de cada palabra: cambio de encuadre si pasan > 2,4 s (Shorts) / 3 s (largos) sin cambio, golpe de zoom con sacudida en cada palabra clave. Cámara con **paralaje** (fondo mueve 100 %, contenido 60 % / 35 %): se siente profundidad y no se cortan textos. Medido en piezas existentes: un cambio cada ~1,6 s en Shorts y ~2,1 s en largos (antes: solo el corte de escena, ~3–7 s). | `pipeline/ritmo.py`, `render/src/Video.jsx` |
| 3. Textos dinámicos | Palabras que aparecen cuando se dicen, la que suena iluminada, 3 por pantalla en Shorts, inclinación alternada; palabra clave con **resaltador que se pinta** + 3 rayitas de énfasis dibujadas a mano. | `Video.jsx` (Captions) |
| 4. SFX | Capa nueva mezclada DESPUÉS de la limpieza de voz: impacto en el gancho, ding en palabras clave, pop en cada sticker, swish suave en barridos. Niveles −15 a −24 dBFS (dentro de lo recomendado y por debajo de la voz). Sonidos sintetizados por nosotros. | `pipeline/capa_sfx.py`, `pipeline/sfx_sinteticos.py` |
| 5. Gancho visual 3 s | Impacto de entrada (zoom 1,2→1 con rebote + sacudida + destello blanco) + golpe en la primera palabra clave. Arreglo de un error viejo: el zoom propio del gancho (1,14 + golpes) cortaba el texto del gancho en 16:9 a los ~3 s (visto en L008). | `Video.jsx`, `Scenes.jsx` |
| 2. Más recursos visuales | Ya existen 68+ stickers temáticos, 8 presets 3D de Blender, 16 tipos de escena; ahora cada sticker suena al aparecer y el Guionista marca palabras clave. Ver pendientes. | SCHEMA "Edición dinámica" |
| Libertad creativa | Paralaje, resaltador pintado y rayitas a mano son ideas propias adaptadas, no copia de un creador. | — |

Prueba: render de 5 escenas de S027 (9:16) y 4 de L008 (16:9) en la nube: sin textos cortados, 21,5 efectos por minuto en Short, pico final −15 dBFS sin voz.

## 3. Pendientes y límites
- **Canal de referencia:** el correo trae el lugar para pegarlo vacío ("[PEGAR AQUÍ NOMBRE O CANAL]"). Se le pide a Felipe; mientras tanto la guía son las tendencias de arriba.
- **B-roll real (filmaciones):** no hay forma de costo cero sin claves: los bancos gratis (Pexels/Pixabay) piden cuenta y clave de API (no va en el repo). Mientras tanto el "B-roll" son escenas 3D de Blender y stickers animados que muestran lo que se dice. Si Felipe crea una clave gratis de Pexels y la carga como secreto `PEXELS_KEY` en GitHub, se puede sumar; no se le pide como obligación.
- **Emojis animados:** el render en Actions no tiene fuente de emojis a color; se usan los stickers propios (misma función, estética coherente).
- **Memes:** no se usan imágenes de memes de terceros (derechos). Se pueden sumar reacciones propias del stickman (poses) en escenas clave.
- **Whoosh:** contradice la orden del 06/12; se aplicó un swish nuevo y suave solo en barridos y se le pregunta a Felipe si lo quiere o si vuelve a cero.
- **Medición:** el Analista compara retención (vistas vs. deslizadas en Shorts, retención media en largos) de las primeras ≥ 5 piezas con la edición nueva contra las 5 anteriores, antes de sacar conclusiones (regla de mejora continua).
