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

Pendiente (fase 1): un módulo por tipo de escena del SCHEMA (numero, barras, lista, comparacion, iconos, mapa, linea_tiempo…), stickers de `ilustraciones.py` portados a SVG, 2 escenarios por tema, conexión en `produce.py` con respaldo automático a Remotion.
