# r014 · Estilo de @proyecto_atom estudiado cuadro por cuadro (15/12/2026)

Pedido de Felipe (correo 14/12/2026 21:16 ART): "empezá a robarle el estilo a atom para incluir en los videos. Yo te doy el permiso. Analizá los estilos fotograma por fotograma y utilizalo para los siguientes videos."

## Límite (regla 7, que el permiso de Felipe no cambia porque los derechos son de ATOM)
Se toma el ESTILO (ritmo, cámara, luz, color, cómo se ponen los subtítulos y las cifras, tipos de escena). NO se copian sus personajes ni su mascota, sus dibujos o escenas concretas (tuerca, pollo, bostezo, Everest…), sus guiones, su voz, su logo ni su cierre "comentá Atom". Sus videos se bajaron solo al servidor temporal de GitHub Actions: al repo van solo números (`research/estilo_atom/*.json`). Las hojas de cuadros estuvieron en un borrador privado y se borran con `estudio_limpiar.yml`.

## Material
- 12 reels de ejemplo que ATOM publica en su propia web (https://proyectoatom.lat/, archivos `assets-v2.proyectoatom.pages.dev/assets/full-*.mp4`), 19–123 s, 720×1280. Instagram, TikTok y YouTube no se pudieron bajar (piden sesión o bloquean bots).
- Comparación con nuestros S032–S035 (P027).
- Herramienta: `pipeline/estudio_estilo.py` + `.github/workflows/estudio_estilo.yml` (PySceneDetect para cortes, flujo óptico para cámara, k-means para paleta, Whisper para la voz, EBU R128 para sonoridad, 4 cuadros por segundo).

## Números (ATOM, mediana de 10 reels de 50–76 s / nuestros S032–S035)
| Medida | ATOM | Nosotros |
|---|---|---|
| Plano medio (cortes reales de imagen) | 4,5–10 s (mediana ≈ 5 s) | 4,8–14 s |
| Cámara en movimiento (cuadros con zoom) | 51–80 % | 64–82 % |
| Cuadros quietos | 9–17 % | 0–1 % |
| Brillo medio (0–1) | 0,36–0,64 (medio/oscuro) | 0,50–0,94 (muy claro) |
| Saturación media | 0,41–0,65 | 0,23–0,60 |
| Altura del subtítulo (0 = arriba) | ≈ 0,32 (tercio superior) | 0,45–0,67 (abajo) |
| Voz, palabras por segundo | 2,9–3,4 | 3,0–3,4 |
| Primera palabra | 0,0 s | 0,0 s |
| Sonoridad | −21 LUFS (la mayoría) | −15 LUFS |

Conclusión: el ritmo de la voz y la cámara ya es parecido. Lo que cambia es la IMAGEN: menos cortes con barrido y más "un objeto protagonista por plano", luz más oscura y cálida, más color, subtítulos chicos que no tapan el dibujo.

## Lo que se ve cuadro por cuadro (recursos de estilo)
1. Un protagonista grande por plano, a pantalla completa, ilustrado con volumen, sin tarjetas blancas ni paneles.
2. Luz de cine: fondos medios/oscuros con degradé, halos, brillos y luz de borde; viñeta.
3. Vista "por dentro": cuando explica un mecanismo pasa a un plano azul oscuro con rejilla de plano y líneas que brillan (como rayos X), y vuelve al exterior.
4. Momento histórico en "archivo": papel sepia, foto vieja y fecha grande.
5. Analogías visuales: un objeto cotidiano que explica el mecanismo (rampa, moneda en un libro inclinado, estufa).
6. Subtítulos chicos, minúscula normal, la frase se arma palabra por palabra y la palabra clave va en un recuadro fino.
7. Cifras en etiquetas chicas pegadas al objeto, con conteo (1 → 3 → 5 → 63 → 5.000).
8. Cámara siempre en movimiento suave (acercamiento lento), cortes limpios sin barridos de color.
9. Gancho: el primer cuadro ya es el protagonista en acción con la pregunta "¿Por qué…?".

## Qué se implementó (15/12)
- `"estilo_visual": "cine"` en el storyboard (`render/src/Video.jsx`): subtítulos "cine" (chicos, minúscula, frase que se arma, palabra clave en recuadro fino; abajo del centro porque arriba nuestras escenas tienen títulos), gradación de cine (viñeta + sombra + halo), cortes limpios (sin barrido de color).
- Tema por escena (`"tema"` dentro de una escena) y 3 temas nuevos (`render/src/themes.js`): `rayosx` (vista por dentro, azul de plano con rejilla), `archivo` (papel sepia, momentos históricos) y `ocaso` (exterior cálido y saturado). Blender usa la paleta `noche`/`stickman` para ellos.
- Prueba: S034 con estilo cine (cuadros 1,5 / 7 / 21 / 28 s) sin textos encimados.

## Pendiente (siguientes pasos, Especialista en animación)
- Presets de Blender de "objeto protagonista" con luz de cine (halo, luz de borde, fondo con desenfoque), para que el protagonista sea un objeto y no siempre el stickman.
- Etiqueta de cifra pegada al objeto con conteo.
- Escenas de analogía.
- Ver si conviene bajar la sonoridad de −15 a ≈ −18 LUFS (ATOM −21): no se cambia sin datos de retención (≥ 5 piezas).
