> **20/12 (chat de Felipe ~16:10 ART), manda sobre las escenas 3D:** los videos se hacen EN 2D con el motor propio `motor2d/` (Blender para el arte 2D, Three.js para las escenas, Node.js para filmar). Storyboard igual que siempre + `"motor": "motor2d"`; con ese motor NO se usan `fondo3d` ni `tipo: escena3d`. Poses y efectos nuevos (`susto`, `sorpresa`, `festejo`, `duda`; `"efecto": "romper"`…) se suman a medida que el motor los tiene. Detalle: `research/r019_motor_2d.md`.

# Formato de guion (storyboard) y meta

> **16/12 (correos de Felipe 20:16 y 20:20 ART), manda sobre lo que diga abajo:** narrador general MARCOS (`narrador`), temas argentinos MARTIN (`narrador_ar` = `el_martin`; `assemble.py` lo asigna con `categoria: "H"` o `"acento": "argentino"`), Juanchi y las demás elegidas como secundarias. Estándar de calidad: `research/r015_estandar_calidad.md` (miniaturas con referencias del nicho y variación, voz sin silencios artificiales, sin sonidito en cada recurso visual, personaje que habla con lip-sync y gesticula, protagonista distinto por video, control de calidad en `meta.control_calidad`). Campos nuevos opcionales: storyboard `semilla_personaje`, `pop_escena`, `sfx_stickers`, `swish`; escena `forma` (0 corto, 1 rulos, 2 largo, 3 pelado, 4 gorra, 5 rodete), `anteojos`, `habla_personaje`; `meta.miniatura.referencias`, `meta.control_calidad`.

## Estilo obligatorio (orden de Felipe, 03/12/2026)
- **Flat motion / vector plano / stickman a color.** Temas: `flat` (día), `stickman` (pastel cálido), `noche` (azul profundo). Rotar (R03).
- **Tema `neon` (13/12, referencia de estilo @proyecto_atom adaptada, ver `research/r013_proyecto_atom.md`):** ciudad nocturna violeta con acentos cian/magenta y cifras que brillan. Para Shorts de dinero, comparaciones y cifras. Rotación de Shorts: flat, stickman, noche, neon. Formato de referencia para Shorts: pregunta cotidiana "¿Por qué…?" / "¿Es cierto que…?" / "¿Qué pasaría si…?" (cuerpo, autos, hogar, objetos) con respuesta verificada, 30–60 s, gancho en el primer segundo.
- **Nada vacío ni plano:** cada escena tiene un escenario ilustrado (`escenario`), y al menos 1 de cada 2 escenas tiene personaje (`pose`, `objeto`) o íconos (`iconos`). Sin relleno innecesario: máximo 3 íconos por escena.
- **Gancho de 5 segundos:** la escena 1 es `gancho` (≤ 5,5 s, ≤ 14 palabras): pregunta o dato imposible de ignorar + personaje reaccionando + 1–3 íconos. Además, `meta.miniatura` es OBLIGATORIO y sigue el estándar de miniaturas del 10/12 (sección "Miniaturas y portadas"): `produce.py` dibuja con él la PORTADA en el formato del video y la pone como primeros 2 cuadros (orden de Felipe 03/12, `research/r004_portadas.md`). Portada = 2–3 palabras enormes con *acento* y UN protagonista grande que destaca; que se entienda en un vistazo en el feed.
- **(01/01/2027, orden de Felipe, REEMPLAZA los dos puntos siguientes) Largos: 2 por semana, solo explicativos e informativos, de 6:00 a 10:00 y NUNCA más de 10:00 (R02: 360-600 s). Sin introducción larga ni relleno, gancho desde el segundo 1. Con escenas de ≤ 14 s alcanzan unas 45–60 escenas y ~1.100–1.500 palabras.**
- **Duración de los largos (orden de Felipe, 03/12/2026; REEMPLAZADA 01/01/2027):** entre 10:00 y 14:59 (600–899 s; R02 lo controla). Con escenas de ≤ 14 s hacen falta unas 60–90 escenas y ~1.500–2.200 palabras de narración. Llegar con contenido real (más casos, ejemplos, preguntas y escenarios), nunca con relleno ni escenas estiradas. Si un tema no da para 10 minutos con datos verificados, se elige otro o se combinan dos ángulos del mismo tema.
- **Videos explicativos (orden de Felipe, 04/12/2026):** además de los largos de 10:00–14:59, hay videos explicativos de un tema a elección (economía, estudio, Argentina, etc.) de **13:00 en adelante**, tope **20:00** (R02, `"tipo_largo": "explicativo"` en el storyboard). Más interesantes, atractivos y detallados cuanto mejor: capítulos con subtítulo en pantalla, ejemplos concretos, una pregunta abierta por capítulo, varias fuentes por capítulo. Entran en lugar de uno de los 3 largos de la semana (máximo 1 por semana). Si el video pasa de 15:00, YouTube permite subirlo (Felipe ya tiene la elegibilidad). Producción: ~12 s de máquina por segundo de video, por eso el tope de 20:00 (300 min de Actions).
- **Voces (orden de Felipe, 13/12/2026, VIGENTE):** narrador = MARCOS (`narrador`); temas argentinos (categoría H o `"acento": "argentino"`) = JUANCHI (`narrador_ar`, automático). Personajes extra: `el_mauricio`, `el_juan` (argentinos), `el_antonio`, `el_fernando`, `el_mark`, `el_antony` (latinos), `el_nahuel`. Solo usarlas si hay más personas en el video. Lo de abajo (05/12) queda como historial.
- **Voces (orden de Felipe, 05/12/2026 15:12):** el narrador es NAHUEL (argentino, `el_nahuel`). Voces secundarias aprobadas: `el_juanchi`, `el_santo`, `el_carlos`, `el_juanma` (hombres) y `el_mirta`, `el_milagros` (mujeres; con ellas SÍ se pueden escribir personajes femeninos con voz propia). También `charon`, `clon_a`, `hombre` y perfiles `gemini_*`. `grave`, `aguda` y `mujer` siguen prohibidas; perfiles `en_prueba`/`sin_uso` (arg_*, el_claudio, el_reynaldo) no se usan: `tts.py` los cambia por el narrador.
- **Categoría H · Datos argentinos (04/12/2026):** comidas, asados, parrillas, economía, historia, etc. Se mezcla con las otras (aprox. 1 de cada 5 piezas). Misma regla de datos: cifra = fuente verificada.

## Gancho y retención (orden de Felipe, 04/12/2026: "explotar al máximo el gancho")
Felipe vio en YouTube, Instagram y TikTok que la mayoría se va sin terminar el video. El gancho (primeros 3–5 s) decide todo; la retención se sostiene con la estructura:
1. **Tres ganchos por pieza.** El Guionista escribe 3 alternativas de gancho y elige la mejor; las deja en `meta.gancho = {"elegido": "...", "alternativas": ["...", "..."], "tipo": "..."}`. Tipos que se rotan: dato imposible ("Un hombre estuvo 11 días sin dormir"), pregunta directa ("¿Y si mañana…?"), promesa con giro ("Lo que pasó después te va a dejar mudo"), contradicción ("Todos creen X; es falso"), cifra enorme en pantalla.
2. **Cero introducción.** Nada de saludo, logo ni "hoy vamos a ver": el segundo 0 ya es el dato, la pregunta o la imagen más fuerte. La primera frase de narración dice algo que el espectador no pueda ignorar.
3. **Bucle abierto en los primeros 5 s:** se plantea algo que solo se resuelve al final ("al terminar te cuento por qué…") y se cumple.
4. **Interrupción de patrón:** en Shorts, algo cambia (escena, zoom, personaje, ícono, sonido) como máximo cada 3–4 s. En largos, cada 8–10 s con micro-cambios y cada 60–90 s un "re-gancho" (nueva pregunta o giro: "pero eso no es lo peor…").
5. **Nunca resolver todo antes del final:** el dato más fuerte va después de la mitad.
6. **Cierre en bucle:** el último cuadro/frase conecta con el primero para que el video se repita solo.
7. **Gancho visual:** primer cuadro completo (portada), personaje con emoción clara, texto ≤ 4–5 palabras enormes, 1 ícono grande; el gancho se mueve desde el cuadro 1 (zoom lento, golpe de zoom a ~1,5 s, íconos que rebotan).
8. **Seguimiento:** el Analista compara retención por tipo de gancho cuando haya ≥ 5 piezas por tipo y escribe la conclusión en `research/`.
- **Whoosh de transición (06/12 → actualizado 12/12):** el whoosh viejo entre escenas sigue apagado (Felipe 06/12: "no queda bien"). Desde el 12/12 (correo 20:56 ART, Felipe pidió "whooshes para transiciones y movimientos") suena un **swish nuevo, corto (0,22 s) y suave (pico −24 dBFS)** solo en los barridos de color (1 de cada 3 cortes). Lo mezcla `pipeline/capa_sfx.py`, no Video.jsx. Se apaga con `"swish": false`.
- **Dinamismo:** no repetir el mismo tipo de escena seguido; un `personaje`, `dialogo` o `escenario` cada 3–4 escenas; preguntas abiertas que se responden más adelante.

## Guion dinámico y divertido (orden de Felipe, 16/12/2026 22:11 ART: "que tenga entusiasmo y que te den ganas de ver el video")
Guía completa con ejemplos y antes/después: `research/r016_guiones_dinamicos.md`. Rige para todo guion nuevo (Shorts y largos).
- **Voz del narrador:** un amigo curioso que no puede creer lo que te está contando. Entusiasmo por sorpresa, ritmo y comparaciones; no por gritos ni "¡increíble!" vacío.
- **7 herramientas, mínimo 5 por guion:** `segunda_persona` (poner al espectador en la escena), `comparacion` (algo cotidiano que se pueda dibujar), `escalada` ("y eso no es lo más raro…"), `humor` (un chiste o exageración del narrador cada 20–30 s), `reaccion` ("espera, espera…"), `giro` (lo que todos creen vs. lo que pasa), `remate` (última frase que cierra el bucle y da ganas de compartir).
- **Curva:** gancho → pregunta que pica → explicación con comparación → giro → remate. En largos, la curva se repite por capítulo con un re-gancho cada 60–90 s y una escena dramatizada por capítulo.
- **Ritmo:** mezclar frases de 12–18 palabras con golpes de 3–6 ("Spoiler: no.") y preguntas; nunca 3 frases planas seguidas; 1 pregunta o exclamación cada 2–3 escenas; conectores de charla. Prohibidas las frases de manual ("en este video", "es importante destacar", "en conclusión"…).
- **Límites:** el humor va en el tono, nunca en las cifras (regla 1); nada copiado de otros creadores (regla 7); sin burlas a personas, grupos ni tragedias; en temas serios el entusiasmo es asombro, no chiste.
- **`meta.guion_vivo`** (obligatorio): `tono`, `herramientas` (lista), `comparaciones`, `chistes`, `giro`, `remate`, `curva`. Y 2 remates alternativos en `meta.remate_alternativas`.
- **Control:** `python pipeline/guion_check.py storyboard media/<ID>/storyboard.json media/<ID>/meta.json` → `GUION OK` antes de subir el pedido (informe `data/qc/<ID>_guion.json`). Si falla, se reescribe; nunca se "rellena" `guion_vivo` con algo que no está en la narración (el control lo detecta).
- **Control de calidad:** `meta.control_calidad` suma la 7.ª pregunta: "¿Dan ganas de verlo hasta el final y de mandárselo a alguien?".

## Estrategia viral: 6 principios (orden de Felipe, correo 18/12/2026 00:55 ART; guía: research/r017_estrategia_viral.md)
"El hook es lo más importante de todo el video": NINGÚN guion está terminado sin gancho optimizado. Campos nuevos en meta (los controla `guion_check.py`):
```json
"gancho": {"elegido": "…", "alternativas": ["…", "…", "…"], "tipo": "pregunta|contradicción|dato inesperado|situación difícil de creer|cifra|promesa con giro|afirmación sorprendente",
           "evaluacion": [{"texto": "<cada candidato, incluido el elegido>", "frena": 1-5, "curiosidad": 1-5, "sorpresa": 1-5, "necesidad": 1-5}],
           "mejora": "qué se cambió para hacerlo todavía más impactante"},
"retencion": {"estructura": "respuesta parcial + pregunta nueva | mito → verdad | …", "preguntas_abiertas": ["textual", "textual"],
              "revelaciones": ["textual", "textual"], "dato_mas_fuerte_escena": 9, "interrupcion": "dónde se rompe lo previsible"},
"loop": {"aplica": true, "como": "la última frase vuelve a …"}  /  {"aplica": false, "motivo": "…"},
"compartible": {"tipo": "dato_sorprendente|debate|emocion|util|dificil_de_creer|identificacion", "motivo": "…", "a_quien": "…"}
```
- ≥ 4 candidatos de gancho de tipos distintos; el elegido = mayor puntaje y ≥ 16/20. Es la 1.ª frase dicha (≤ 14 palabras, ideal ≤ 10), con *clave*, sin "¿Sabías que…?" ni arranques genéricos.
- Dato más fuerte en la 2.ª mitad; responder a medias y abrir otra pregunta; romper lo previsible al menos una vez.
- Loop cuando el tema lo permite (no forzarlo); duración = la que pide el contenido, sin segundos de relleno.
- Variar: no convertir los 6 principios en plantilla; al menos 1 de cada 4 Shorts prueba un gancho o estructura poco usado.
- Medición: `python pipeline/aprendizaje.py` (ciclo 19:30) → `data/aprendizaje/<fecha>.md`; conclusiones solo con ≥ 5 piezas por grupo.

## Edición dinámica (orden de Felipe, 12/12/2026 20:56 ART: "ritmo x1000 más rápido", retención al máximo)
Objetivo: un cambio visual cada 2–3 s, textos que siguen la voz, SFX sincronizados y un gancho visual fuerte en los primeros 3 s, sin saturar. Investigación y fuentes: `research/r012_edicion_dinamica.md`.
- **Cómo funciona (automático en `produce.py`):** después de las ilustraciones, `pipeline/ritmo.py` lee los tiempos reales de cada palabra (`palabras`) y escribe `acentos` en cada escena: `impacto` (cuadro 0 del gancho), `golpe` (palabra clave) y `encuadre` (si pasan más de 2,4 s en Shorts o 3 s en largos sin cambio). También fija el cuadro de aparición de cada sticker (`a`). `render/src/Video.jsx` usa esos acentos para la cámara y `pipeline/capa_sfx.py` para el sonido: imagen y sonido caen en el mismo cuadro.
- **Cámara viva con paralaje:** el fondo recibe todo el movimiento (cambios de encuadre de hasta 1,08, golpe de zoom +8 % con sacudida de 4 cuadros) y el contenido una fracción (60 % en 9:16, 35 % en 16:9), así nada importante se corta. Tope total 1,14. Gancho: entra desde 1,2 con rebote, sacudida y destello blanco de 4 cuadros.
- **Subtítulos dinámicos:** las palabras aparecen cuando se dicen (pop), la que suena se ilumina con el acento del tema, Shorts 3 palabras por pantalla (largos 4), grupos inclinados ±1,5° alternados. **Palabras clave** = resaltador de color que se pinta de izquierda a derecha, 1,18× más grandes, inclinadas, con 3 rayitas de énfasis dibujadas a mano. Sin el amarillo/verde "estilo Hormozi" (ya cansa): se usa el color del tema.
- **SFX (después de limpiar la voz, nunca pasan por DeepFilterNet):** `impacto` grave en el gancho (pico −15 dBFS), `ding` en cada palabra clave (−21), `pop` cuando aparece un sticker (−21; se omite si cae a < 0,25 s de otro efecto), `swish` suave en los barridos (−24). Limitador a −1,9 dBFS. Sonidos propios sintetizados (`pipeline/sfx_sinteticos.py`, costo cero). Informe por pieza: `data/qc/<ID>_sfx.json` (efectos por minuto).
- **Guionista (obligatorio desde el 13/12):** marcar con `*asteriscos*` 1–2 **palabras clave por escena en la `narracion`** (el dato, la cifra, la palabra sorpresa). La voz no los lee (`tts.py` los quita); el sistema hace golpe de zoom + ding + resaltador en ese instante. Máx. 2 golpes por escena, separados ≥ 1,2 s. También cuentan las `*palabras*` del texto en pantalla si la voz las dice, y magnitudes (millones, mil, récord, nunca, mito…).
- **Gancho visual de 3 s:** primera palabra de la narración = la más fuerte; en el gancho poner la palabra clave en los primeros 1,5 s. Escena 1 con personaje con emoción + 1–2 íconos que rebotan; nada de introducción.
- **Variedad:** no dos escenas seguidas del mismo tipo; cada 3–4 escenas un recurso distinto (3D, número, comparación, línea de tiempo, diálogo, stickers clave). Escenas de Shorts de 2–4 s.
- Apagar: `"ritmo": false` (vuelve la cámara y subtítulos de antes, sin SFX nuevos), `"sfx": false`, `"swish": false`.

## Ilustraciones y stickers temáticos (orden de Felipe, 07/12/2026)
Felipe: "que los videos no sean solamente imágenes de fondo con narración": dibujos, íconos y stickers que acompañan la voz y dependen del tema (Argentina: mate, termo, yerba, parrilla, bife, chorizo, empanada, alfajor, bandera_arg, mapa_arg, sol_mayo, pelota · economía: billetes, bolsa_dinero, banco, calculadora, alcancia, tarjeta, precio · historia: pergamino, mapa_antiguo, columna, espada, casco, corona, barco, castillo, piramide, canon · ciencia: atomo, molecula, adn, telescopio, microscopio, iman, dinosaurio, bacteria, pildora, termometro, hielo, nube, volcan · curiosidades y animales: pulpo, tiburon, medusa, langosta, almeja, rata_topo, pez, gato, perro, pajaro, flamenco, huella, cama, zzz, cafe, nota_musical, camara, regalo, dado, diamante, zapatilla, avion, pulgar, reloj_arena, vela, exclamacion). Todos sirven también en `iconos`, `objeto` y `objeto_grande`. Código: `render/src/Ilustraciones.jsx`; hoja de muestra: correr el script de la sección siguiente o mirar una hoja de control.
- **Por escena:** `"stickers": ["mate", {"n": "bife", "en": "asado"}, {"n": "billetes", "t": 1.2, "pos": 1, "anim": "sello"}]`. `en` = el sticker aparece cuando la voz dice esa palabra (tiempos de Whisper); `t` = segundo de la escena; sin nada, se reparten. Entradas que rotan solas: pop, cae, gira, desliza, sello; después flotan y se balancean, y se van al final de la escena.
- **Automático:** `produce.py` corre `pipeline/ilustraciones.py` antes del render: en las escenas sin `stickers` busca palabras de la narración con dibujo y agrega hasta 2 (1 en Shorts). No repite un dibujo en 4 escenas seguidas ni más de 3 veces por largo (1 por Short); no toca la escena 1 (portada), ni barras/líneas/listas/línea de tiempo/comparación/cita/3D/cierre, ni escenas con 2 o más íconos; nunca 3 escenas seguidas con stickers automáticos. `"stickers": []` apaga una escena; `"ilustraciones": false` apaga el video. Probar sin escribir: `python pipeline/ilustraciones.py media/<ID>/storyboard.json --seco`.
- **Guionista:** poner a mano `stickers` en las escenas clave (gancho de capítulo, dato fuerte, re-gancho) eligiendo dibujos del tema del video; el automático completa el resto. Ilustración = relación directa con lo que se dice; nada de relleno.
- **Estética coherente por video:** `estilo_ilustraciones` en el storyboard (si falta, sale del tema): `sticker` (borde blanco, tema flat), `doodle` (contorno de tinta que "tiembla" como dibujo a mano, tema stickman), `brillo` (halo suave, tema noche).
- **Sin saturar:** máx. 3 por escena en 16:9 y 2 en 9:16, en la franja de arriba (16:9) o en los bordes a media altura (9:16), lejos de subtítulos, tarjetas y personajes; en diálogos, en la esquina opuesta al globo.
- **Nuevos dibujos:** se agregan en `ILU` (viewBox 0–100, vector plano, contorno #1D1A2B) y, si corresponde, sus palabras en `DICC` de `pipeline/ilustraciones.py`. El Especialista en animación suma dibujos nuevos cada semana para que no se repitan siempre los mismos.

## Shorts de datos curiosos y remisión al largo (orden de Felipe, 07/12/2026)
- Los Shorts son sobre todo de la serie **datos curiosos** (cualquier tema; H sigue en ~1 de cada 5). Los largos, del tema que elija el Director.
- Un Short con tema distinto de los largos **no** dice "la historia completa está en YouTube", "video completo en el canal" ni nada parecido (ni en la voz, ni en pantalla, ni en descripción/leyenda). Solo un tráiler con `largo_relacionado` (mismo tema, sale después del estreno) puede remitir al largo. R15 del GATE lo controla.

## Miniaturas y portadas: estándar obligatorio (orden de Felipe, 10/12/2026)
Vale para la miniatura de YouTube (`<ID>_mini.jpg`) y la portada (primer cuadro de cada video). Dibujo: `render/src/Miniatura.jsx`. Control: `pipeline/miniatura_check.py` y regla R13 del GATE (si falla, no hay GATE PASS). Razones y ejemplos: `research/r010_miniaturas.md`.
- **Antes de escribir `meta.miniatura`** (Guionista + Director): 1) leer el guion completo; 2) elegir la idea más llamativa; 3) un solo concepto visual que la represente; 4) un texto corto que despierte curiosidad; 5) componer con las 3 reglas; 6) mirar la vista en celular (`vista_movil` del pedido) antes de programar.
- **1. Una sola idea:** `idea` = esa idea en una frase (obligatoria). Un protagonista (`protagonista`, ícono de la biblioteca), como mucho un personaje chico que reacciona (`pose`). Nada de `iconos` de relleno (la miniatura nueva no los dibuja). Flecha solo con `composicion: "flecha"`, cuando lleva la mirada al detalle.
- **2. Pocas palabras:** `texto` de 2–3 palabras (máximo 4; R13 falla con 5+), con una `*palabra*` de acento. Complementa el título, NO lo copia (R13 falla si el texto está dentro del título). `etiqueta` opcional ≤ 2 palabras (año, lugar, cifra).
- **3. Elemento que destaca:** el protagonista ocupa 60–130 % del alto, con halo y contorno blanco sobre fondo liso de color fuerte (`fondo: "liso"` por defecto; `"escenario"` solo si suma). Control a 168 px de ancho: contraste ≥ 0,12 y letra ≥ 6 px (ideal ≥ 8).
- **Sin plantilla:** cada pieza combina `composicion` × `paleta` × `pose` según su tema; R13 falla si la combinación repite la de alguna de las 3 piezas anteriores del mismo tipo (L o S), y avisa si la composición se repite 3 veces seguidas.
  - `composicion`: `heroe` (protagonista enorme + texto al costado), `personaje` (stickman grande con emoción + objeto), `numero` (cifra gigante), `versus` (dos objetos, fondo partido, `objeto_b`, `separador`: `vs`|`flecha`, `paleta_b` opcional), `flecha` (anillo + flecha al protagonista), `zoom` (protagonista enorme que se sale del cuadro).
  - `paleta`: espacio, historia, dinero, naturaleza, cuerpo, tecnologia, argentina, misterio, alerta, sol (si falta, se elige por el protagonista). `lado`: `derecha` (por defecto) | `izquierda`.
- Probar antes de producir: `python pipeline/miniatura_check.py meta media/<ID>/meta.json` (debe decir MINIATURA OK).

## Estilo "cine" (orden de Felipe, 14/12/2026 21:16; estudio en research/r014_estilo_atom.md)
- Storyboard: `"estilo_visual": "cine"` en todo Short y largo nuevo. Cambia los subtítulos (chicos, minúscula normal, la frase se arma palabra por palabra, la palabra clave de `*asteriscos*` en recuadro fino), suma gradación de cine (viñeta, sombra y halo) y usa cortes limpios (sin barrido de color; `"transiciones": "barrido"` lo vuelve a poner).
- Tema por escena: `"tema": "rayosx"` en las escenas que explican el mecanismo "por dentro" (azul de plano con rejilla), `"tema": "archivo"` en los momentos históricos (papel sepia, con fecha), y el resto con el tema del video. Tema `ocaso` (exterior cálido y saturado) se suma a la rotación de temas.
- Un protagonista grande por escena y lo menos posible de tarjetas blancas; cifras cortas.
- Nunca copiar personajes, escenas, textos, voz ni el cierre de @proyecto_atom (regla 7).

## media/<ID>/storyboard.json
```json
{
 "id": "L002", "formato": "16:9" | "9:16", "tema": "flat" | "stickman" | "noche", "escenario": "ciudad",
 "categoria": "A-G", "idea": "I0xx", "verificado": true,
 "verificacion": {"por": "verificador", "fecha": "AAAA-MM-DD", "notas": "qué se comprobó y dónde"},
 "emocion": 0.55,
 "escenas": [ {"tipo": "...", "narracion": "texto hablado", "voz": "narrador", "escenario": "...", ...props} ]
}
```
- `narracion`: lo que dice la voz (≤ 30 palabras por escena en largos, ≤ 12–14 en Shorts). Números en palabras ("tres coma siete").
- `voz` (opcional): `narrador` (Nahuel, por defecto) o cualquier perfil aprobado de la línea "Voces" de arriba (diálogos: alternar narrador con `el_juanchi`, `el_mirta`, etc.). Las voces `grave`, `aguda` y `mujer` están PROHIBIDAS (orden de Felipe 03/12: suenan robóticas); si aparecen, `tts.py` las cambia por el narrador. Personajes femeninos: `el_mirta` o `el_milagros`. Solo los perfiles con `credito: true` (Piper sharvard, sin uso) agregan crédito CC BY.
- `*palabra*` resalta en color de acento (en `narracion`: palabra clave con golpe de zoom + ding + resaltador; 1–2 por escena, ver "Edición dinámica"). `dur`, `audio`, `palabras` e `id` los completa el sistema.
- Escenas con cifras (numero, barras, linea, iconos) llevan `fuente` (R09). Ejemplos ilustrativos: decirlo en pantalla y en `fuente`.
- Toda frase de voz se verifica con Whisper (sin muletillas, repeticiones, cortes ni pausas largas) y se regenera si falla.

## Escenarios (`escenario`)
ciudad, campo, espacio, interior (u oficina), laboratorio, antiguo, abstracto.

## Personajes (stickman a color)
`pose`: neutral, piensa, sorpresa, señala, camina, corre, triste, feliz, explica, sostiene · `objeto`: ícono en la mano ·
`ropa` (0–5, color de remera), `tono` (0–3, piel), `peinado` (0–3), `expresion` (sonrisa, feliz, sorpresa, triste, piensa), `flip`.

## Íconos (`iconos`, `objeto`, `objeto_grande`, `iconos_items`)
dinero, moneda, bombilla, cerebro, reloj, globo, casa, auto, pan, corazon, rayo, libro, cohete, lupa, grafico, baja, sube, estrella, fuego, gota,
arbol, telefono, check, cruz, pregunta, alerta, escudo, llave, trofeo, ojo, planeta, luna, sol, personas, balanza, bandera, calendario, fabrica, ciencia.
Más todas las ilustraciones temáticas de la sección "Ilustraciones y stickers temáticos" (07/12).
`modo_iconos`: flotar (por defecto), lluvia, fila.

## Tipos de escena
| tipo | props |
|---|---|
| gancho | texto (3–7 palabras gigantes), etiqueta?, numero? (en vez del personaje), pose?, objeto?, objeto_grande?, iconos[] |
| titulo | texto, sub?, iconos? |
| pregunta | texto, etiqueta?, pose?, iconos? |
| texto | lineas[] (la primera grande) o texto; pose?/objeto? (personaje al lado; `personaje: false` lo quita) |
| numero | valor, prefijo?, sufijo?, decimales?, etiqueta, fuente, iconos? |
| barras / linea | titulo, datos[{nombre, valor, etiqueta_valor?}], fuente |
| comparacion | titulo?, a{titulo, puntos[], icono?}, b{titulo, puntos[], icono?} |
| lista | titulo?, items[], iconos_items[]? |
| linea_tiempo | titulo?, hitos[{fecha, texto}] (3–5) |
| iconos | titulo, total, marcados, columnas, fuente ("1 de cada N") |
| personaje | pose, globo?, objeto?, iconos?, modo_iconos? |
| dialogo | a{pose, ropa…}, b{pose, ropa…}, habla: "a"/"b", globo |
| escenario | pose (camina/corre se desplazan), objeto?, texto? (cartel), iconos?, modo_iconos? |
| cita | texto, autor (solo citas verificadas; si es paráfrasis, decirlo) |
| planeta | texto?, color?, luna? |
| cierre | texto? |
| escena3d | texto? (cartel arriba), fondo3d? (preset; si falta, sale del `escenario`). Solo el clip 3D de Blender, sin tarjetas |

Cualquier escena acepta además `stickers` (ver "Ilustraciones y stickers temáticos").

## Escenas 3D con Blender (orden de Felipe, 05/12/2026: Blender como herramienta principal)
- Cualquier escena puede llevar `"fondo3d": "<preset>"`: en vez del fondo plano, `produce.py` renderiza con Blender (`pipeline/blender3d.py`) un clip 3D de la duración de la escena, con los colores del `tema`, y Remotion dibuja encima lo de siempre (textos, stickman, íconos, subtítulos). `"fondo3d": "auto"` toma el preset del `escenario`.
- Presets: `planeta` (globo low-poly girando con luna y anillo), `ciudad` (avenida con edificios y autos, cámara avanzando), `dinero` (lluvia de monedas, pilas y billete), `cohete` (despegue entre nubes y estrellas), `campo` (lomas, árboles, casa, camino), `cerebro` (dos hemisferios con chispas que orbitan), `reloj` (agujas girando, cubos flotando), `grafico` (barras 3D que crecen + flecha). `tema3d` opcional cambia la paleta solo de esa escena.
- Estilo: low-poly plano con 3 tonos por cara y contorno de tinta, para que combine con el flat/stickman. 720p a 15 cuadros/s (Remotion lo escala); medido en Actions: ~12 s de máquina por segundo de clip. `grafico` es decorativo (alturas al azar): nunca usarlo para mostrar cifras reales; para datos van las escenas `barras`/`linea`.
- Cuánto usar: Shorts 1–3 escenas 3D (tope 30 s; ideal el gancho o el giro), largos 6–10 (tope 120 s ≈ 25 min de Actions; gancho, re-ganchos y cambios de capítulo). Lo que pase el tope queda con fondo plano automáticamente. Si Blender falla, la escena sale con fondo plano y queda un aviso: nunca frena la pieza.
- Muestras de todos los presets: workflow `blender_muestras.yml` → release `blender-muestras` (hojas `hoja_16x9.jpg` y `hoja_9x16.jpg`). Nuevos presets se agregan en `blender3d.py` (lista `PRESETS`).

## media/<ID>/meta.json
```json
{"id": "L002", "idea": "I0xx", "categoria": "A-G", "titulo": "≤ 70 caracteres, sin mayúsculas gritadas",
 "descripcion": "... \n\nFuentes:\n- ...", "etiquetas": ["..."], "categoria_youtube": "27",
 "leyenda": "texto para TikTok/Reels con hashtags", "largo_relacionado": "L00x (solo Shorts que salen de un largo)",
 "miniatura": {"idea": "la idea más llamativa del video, en una frase", "texto": "2–3 palabras *acento* (no copia el título)", "etiqueta": "opcional, ≤ 2 palabras",
               "composicion": "heroe|personaje|numero|versus|flecha|zoom", "protagonista": "ícono", "objeto_b": "solo versus", "numero": "solo numero",
               "pose": "opcional", "paleta": "opcional", "lado": "derecha|izquierda", "fondo": "liso|escenario"},
 "demo": false}
```
`demo: true` = pieza de muestra: se produce pero NUNCA se publica.
Categorías de YouTube: 27 Educación, 28 Ciencia y tecnología, 22 Personas y blogs, 24 Entretenimiento.

## Sistema viral de 6 fases (orden 21/12/2026; guía y formato completo: research/r020_sistema_viral.md)
`meta.viral` = `{fase1:{descubrimiento,pregunta,tipo}, fase2:{enganche,sencillo,pregunta,pregunta_final}, fase3:{investigacion:[{referencia,fuente,se_toma}],uso:[{escena,recurso,herramienta}]}, fase5:{respuestas:{7 preguntas:true},ciclos,ajustes}, hipotesis_aprendizaje}`.
Control: `python pipeline/viral.py check media/<ID>/meta.json` → `VIRAL OK` (informe `data/qc/<ID>_viral.json`). Fase 1: `viral.py descubrir` sobre `data/viral/<fecha>_descubrimiento.json` (10 candidatas, 5 criterios 1–5).
