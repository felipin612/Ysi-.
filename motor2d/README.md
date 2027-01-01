# motor2d · motor 2D propio de ¿Y SI...? (orden de Felipe 20/12, especificación: research/r019_motor_2d.md)

Blender fabrica el arte 2D, Three.js dibuja cada escena con cámara ortográfica y Node.js filma cuadro a cuadro.

```
node motor2d/render.mjs <storyboard.json> <salida.mp4> [--still=cuadro.png@segundo]   # misma interfaz que render/render.mjs
python motor2d/blender/arte2d.py [--temas noche,flat] [--escenarios campo,ciudad] [--luna]  # con bpy==4.5.0
```

| Archivo | Qué hace |
|---|---|
| `render.mjs` | Servidor local + Chrome sin pantalla (SwiftShader) en 2 páginas en paralelo, cuadros JPEG → ffmpeg (H.264 veryfast, CRF 20), voz por escena con su desfase (`respiro`) y música en bucle (`volumen_musica`, 0,08). Sin SFX (los pone `capa_sfx.py`). |
| `web/motor.js` | `cargar(sb)` y `renderAt(t)` deterministas; capas con paralaje; cámara viva (encuadre nuevo por escena, golpe de zoom en las *palabras clave*, sacudidas). Paleta leída de `render/src/themes.js`. |
| `web/personaje.js` | Stickman 2D con esqueleto e IK de 2 huesos, 12 poses (`neutral`, `explica`, `señala`, `piensa`, `mira_arriba`, `sorpresa`, `susto`, `festejo`, `duda`, `sostiene`, `camina`, `corre`), respiración, parpadeo, peso, gestos al hablar, lip-sync con `palabras`, saltos con squash & stretch, variación por semilla (piel, bufanda, peinado/gorra, anteojos). |
| `web/fondo.js` | Cielo, estrellas o sol y nubes, `lejos`/`cerca` (PNG de Blender o respaldo procedural), suelo y primer plano. |
| `web/efectos.js` | Luna (entera → grietas que se dibujan → estalla en piezas planas con contorno + rocas), destello, onda de choque, polvo, líneas de velocidad. |
| `web/textos.js` | Título en Anton con la clave en color, subtítulos cine palabra por palabra con la clave en recuadro, fuente. |
| `blender/arte2d.py` | Cordillera con nieve y cara en sombra (2 tonos), lomas con árboles, skyline con ventanas, Luna; Cycles con emisión plana + contorno Freestyle, PNG con alfa. |
| `pruebas/luna_2d.json` | Prueba de la fase 0 (no se publica, sin voz ni datos). |

Campos del storyboard que suma el motor (opcionales): `"motor": "motor2d"`, `objeto` (`{"tipo": "luna", x, y, r, grietas: [desde, hasta], grietasCompletas, estalla}`), `poses` (`[{en, pose}]`), `saltos` (`[{en, alto, dur}]`), `efectos` (`destello`, `onda`, `polvo`, `velocidad`, `sacudida`), `camara` (`{z, x, y, hacia: {z, x, y}}`), `personaje_x`, `personaje_escala`, `personaje: false`.

Fase 1 (22/12): tipos `gancho, titulo, pregunta, texto, personaje, escenario, numero, comparacion, planeta, cierre` (otro tipo corta el render y `produce.py` usa Remotion); 113 dibujos propios (`web/dibujos/iconos.json`, se regenera con `cd render && node ../motor2d/herramientas_iconos.mjs`) como stickers con contorno, en el cuadro que marca `ritmo.py`; escenarios por capas `interior, laboratorio, antiguo, espacio` (`web/escenarios.js`) además de ciudad y campo; contorno claro en el personaje; cámara con los acentos de `ritmo.py`; piso fijo en vertical. `"comparar_motor": true` rinde el mismo storyboard con el otro motor y deja `<ID>_comparacion.jpg` en el release. Revisar escenas sin filmar: `--stills=carpeta@1,2.5,4`.

23/12: tipos `lista` (hasta 4 ítems) y `barras` (hasta 3 datos, escala desde cero), prueba en `pruebas/lista_barras.json`; dibujos animados `disco` y `chicle` (`web/animados.js`); dibujos `mosquito, disco, chicle, media_nailon` (117 en total).

24/12: dibujos animados `reloj_volando` (agujas desbocadas y alas; usar `tam` ≈ 0,72 al lado del personaje) y `calendario_volando` (pierde las hojas).

25/12: dibujos animados `enchufe` (tipo I argentino con cara preocupada que mira y parpadea), `nube_cara` y `tostada` (salta con vapor).

25/12 (C005): estilo pueblo de bloques en `web/estilos/roblox.js`, con `"estilo_visual": "roblox"`. Campos: storyboard `protagonista` (`{semilla, ropa, piel, pantalon}`), escena `vecino` (mismo formato, otro personaje), `huss` (`[1.6, 2.1]`: segundos de cada respiración), `escenario: "pueblo_noche"`. Prueba: `pruebas/pueblo_bloques.json`.

26/12: dibujos animados `pie_arena` (pie que salta), `corte_arena` (el calor queda arriba) y `pozo_arena` (palita que cava); escenarios `playa` y `desierto` (tapan el suelo del tema con arena; pedir `escenario_marca: true`); dibujos `bombon`, `examen`, `ojotas`.

31/12: `web/animados_b.js` (22 dibujos con piezas reutilizables `cara`, `tableta`, `mate`, `corazon`, `hojaDiario`): chocolate y granitos (S069) y lenguaje del mate (S070). Los nuevos van ahí.

01/01/2027 (C008, fase 3): formato 16:9 para largos. La escala sale del alto (`U` = 0,72), títulos arriba, subtítulos bajo el piso, hasta 2 dibujos por escena (`grande: true` agranda el sticker). `web/animados_c.js`: 31 dibujos (ventanilla del avión, billetes, eclipse). Conviene un `tema` distinto por capítulo. Primer largo: L010.

Pendiente: `linea, iconos, linea_tiempo, dialogo, cita, mapa`; 2 escenarios por tema dibujados con Blender (hoy solo noche/campo); más ropa en el personaje.
