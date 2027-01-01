<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · edicion

## regla
M0057 · regla · edicion · Edición dinámica: retención al máximo
   Cambio visual cada 2-3 s (ritmo.py: encuadre si pasan >2,4 s Shorts / 3 s largos), zooms/golpes en palabras clave, subtítulos que aparecen con la voz y palabra clave con resaltador, SFX sincronizados sutiles (capa_sfx.py), gancho visual fuerte en 0-3 s, recursos visuales con propósito (no decorativos). Investigar tendencias y usarlas como guía, nunca copiar. Detalle: SCHEMA 'Edición dinámica' y research/r012.
   fuente: correo 12/12 20:56 · registrada 2026-12-12T21:12
M0154 · regla · edicion · Videos en 2D con motor propio Blender + Three.js + Node.js
   Desde el 20/12 la imagen de cada video se hace EN 2D (no 3D) con motor2d/: Blender = arte 2D ortográfico y plano por capas; Three.js = escenas 2D con cámara ortográfica, stickman 2D con esqueleto, efectos y cámara viva; Node.js = filmación cuadro a cuadro con Chrome sin pantalla + ffmpeg. Todo lo demás del flujo sigue igual. Prohibido perspectiva/3D y bancos de imágenes. Reemplaza escenas 3D del 05/12. Fases y criterios en research/r019_motor_2d.md; Remotion de respaldo.
   fuente: chat 20/12 ~16:10 · registrada 2026-12-20T16:11
M0218 · regla · edicion · Roblox en 3D, prueba entre 3 estilos
   3D completo, preguntas + 'En este pueblo', ~1 min, gancho 5 s; no usar el audio exacto del huss (regla 7)
   fuente: correo 26/12 20:16 · registrada 2026-12-26T20:33
M0252 · regla · edicion · Segundo estilo (motor2d cine, no Roblox) permanente en Shorts y largos
   Producción regular y permanente con todas sus características; Roblox sigue en pausa. Autonomía total del proceso (orden C008).
   fuente: correo 01/01 00:44 UTC (31/12 21:44 ART) · registrada 2026-12-31T22:02

## preferencia
M0023 · preferencia · edicion · Estilo visual flat/stickman/noche
   Flat motion, vector plano, stickman a color; rotación de temas entre largos (R03). Videos no vacíos ni planos, sin relleno.
   fuente: correo 03/12 · registrada 2026-12-10T18:54
M0024 · preferencia · edicion · Ilustraciones y stickers temáticos
   Dibujos/íconos/stickers 2D que acompañan lo que se dice según el tema, sin repetir siempre los mismos, sin saturar, con animación de aparición.
   fuente: correo 07/12 01:03 · registrada 2026-12-10T18:54
M0059 · preferencia · edicion [HIPÓTESIS] · Swish suave solo en barridos (a confirmar)
   Felipe pidió whooshes para transiciones y movimientos (12/12), contradiciendo el 06/12. Se usa swish nuevo de 0,22 s a -24 dBFS solo en barridos (1 de cada 3 cortes); se le preguntó si lo quiere. Si dice que no: swish:false por defecto en capa_sfx.py.
   fuente: correo 12/12 20:56 · registrada 2026-12-12T21:12

## puntual
M0063 · puntual · edicion · Pedir a Felipe el canal de referencia de edición
   El correo del 12/12 dejó vacío '[PEGAR AQUÍ NOMBRE O CANAL]'. Pedido en la respuesta; cuando lo mande, analizar ritmo/transiciones/subtítulos/SFX y adaptar sin copiar (r012).
   fuente: correo 12/12 20:56 · registrada 2026-12-12T21:12

## correccion
M0210 · correccion · edicion · 'cara' ya no pone el sticker de precio
   ilustraciones.py ponía una etiqueta de precio cuando la voz decía 'cara' en el sentido de rostro (pasó en S056). Se sacó 'cara' del diccionario; para precio quedan caro, cuesta, vale.
   fuente: ciclo Producción 26/12 · registrada 2026-12-26T08:11

## decision
M0060 · decision · edicion · SFX nuevos se mezclan después de la limpieza de voz
   capa_sfx.py corre después de limpiar_voz en produce.py: si los SFX estuvieran en el render, DeepFilterNet los trataría como ruido y efectos_fit no los conoce. Tiempos únicos en storyboard (acentos, sticker.a) para que imagen y sonido coincidan.
   fuente: ciclo Correo 13/12 · registrada 2026-12-12T21:12
M0164 · decision · edicion · Motor 2D principal, por etapas
   Felipe delegó la decisión. Piloto → 1 de los 2 Shorts diarios hasta 5 piezas por motor → todos si el % visto no cae más de 10 % contra Remotion (orden C001).
   fuente: chat 22/12 · registrada 2026-12-22T02:10

## error
M0038 · error · edicion · El whoosh de transición sonaba mal
   qué: Transiciones de escena
   falló: A Felipe no le gustó el whoosh
   causa: Efecto de sonido entre escenas
   solución: Apagado por defecto en Video.jsx; v3 sin whoosh para piezas viejas
   la próxima: No sumar efectos de sonido nuevos sin muestra previa
   fuente: correo 06/12 13:36 · registrada 2026-12-10T18:54
M0062 · error · edicion · El texto del gancho quedaba cortado a la izquierda a los ~3 s (L008)
   qué: Gancho de largos 16:9
   falló: El texto del gancho quedaba cortado a la izquierda a los ~3 s (L008)
   causa: Gancho en Scenes.jsx tenía zoom propio 1,14 + golpes de 0,06 con origen central y texto alineado a la izquierda
   solución: Con acentos (edición dinámica) el gancho solo empuja a 1,03; la cámara de Video.jsx hace impacto y golpes con paralaje
   la próxima: Probar fotogramas 16:9 a los 2-4 s del gancho cuando se toque la cámara
   fuente: ciclo Correo 13/12 · registrada 2026-12-12T21:12
M0213 · error · edicion · La tarjeta blanca tapaba los subtítulos; GATE PASS no lo detecta
   qué: Escena barras de Remotion en 9:16 (S057)
   falló: La tarjeta blanca tapaba los subtítulos; GATE PASS no lo detecta
   causa: Tarjeta centrada de 1.300 px de alto que llega a la línea de subtítulos
   solución: Barras vertical más baja y corrida hacia arriba en Scenes.jsx
   la próxima: En los cuadros previos mirar barras y tarjetas altas con subtítulo de 2 palabras o más
   fuente: ciclo Producción 26/12 · registrada 2026-12-26T08:32

## metodo
M0061 · metodo · edicion · Cámara con paralaje para no cortar textos
   Zoom/desplazamiento completo al fondo y fracción al contenido (0,6 en 9:16, 0,35 en 16:9), origen 50% 40%, tope 1,14. Con zoom uniforme 1,08 se cortaban textos alineados a la izquierda en 16:9.
   fuente: ciclo Correo 13/12 · registrada 2026-12-12T21:12
M0177 · metodo · edicion · Motor 2D: mirar fotogramas en la nube antes del pedido
   En la sesión: cd motor2d && npm ci; CHROME_BIN=/usr/bin/google-chrome node motor2d/render.mjs <storyboard> /tmp/x.mp4 --stills=carpeta@1,2.5 (segundos). Igual en render/ con --still=png@seg (hay que poner dur). Evita gastar un pedido por un texto tapado. Tipos nuevos lista (≤4) y barras (≤3); animados disco y chicle.
   fuente: ciclo Producción 23/12 · registrada 2026-12-23T08:08
M0208 · metodo · edicion · Escenarios playa y desierto, y 6 dibujos nuevos
   motor2d: escenario playa/desierto con escenario_marca true (si no, aparece el pasto del tema); dibujos animados pie_arena, corte_arena, pozo_arena, reloj_ojo; dibujos bombon, examen, ojotas, gallina. En Remotion, un objeto en la mano con pose sorpresa queda tapado por la cabeza: usar objeto_grande.
   fuente: ciclo Producción 26/12 · registrada 2026-12-26T08:11

## Archivo (reemplazadas, archivadas, vencidas)
- M0022 [reemplazada → M0059] Sin whoosh de transición
- M0025 [reemplazada → M0154] Blender como herramienta principal
