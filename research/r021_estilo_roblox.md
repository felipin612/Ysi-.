# r021 · Estilo Roblox ("In This Town" / "Huss Huss Huss") + skills por estilo + voz del estilo (25/12/2026)

Origen: 4 correos de Felipe del 25/12 (02:08, 02:09, 06:51 y 07:47 UTC). Skills creadas: `skills/` (8 estilos, `python skills/_generar.py`).

## Qué pidió
1. Explorar y producir de forma autónoma videos con estética Roblox (trends "In This Town", "Huss Huss Huss"), como formato ADICIONAL (no reemplaza la estrategia actual; si ve potencial, puede producirlo y probarlo).
2. Una skill independiente y detallada por CADA estilo trabajado (más el nuevo); elegir la skill automáticamente al producir.
3. Voz distinta para el estilo nuevo: investigar qué voces se usan y buscar la más parecida en ElevenLabs.
4. Usar las herramientas de código que den mejor resultado, para TODOS los estilos.

## Qué se verificó (fuentes de terceros; muchas venden herramientas, sus "recetas" son afirmaciones suyas)
- Origen (Know Your Meme): video de @larpniverse del 13/11/2026 en TikTok: personaje de Roblox con un balón que dice que todos en el pueblo salen de fiesta menos él; el "huss" imita una respiración.
- Fórmula en 4 tiempos (Clippie/Oakgen): regla absurda → escalada con 3 ejemplos → excepción con "huss" ("excepto yo") → remate; 15-30 s la versión meme, 45-75 s la de historia; cortes cada 2-3 s, subtítulos palabra por palabra, cierre en la cara del personaje.
- Voz: "calm, flat narrator who sounds unbothered" (Clippie); "Flat and calm. The joke works because the narrator never sounds excited" (Oakgen); el original suena como un chico (Clippie).
- Discrepancias entre fuentes: vistas del original (36 M en 6 días vs 112,9 M), fecha de primera aparición, duración (75 s vs ~1 min) y música ("One More Time" según Virlo vs lip dub/remixes según KYM). No hay dato confiable de rendimiento propio: se mide en prueba.
- URLs: knowyourmeme.com/memes/huss-huss-huss-in-this-town-everybody-goes-out-partying-except-me · clippie.ai/blog/how-to-make-in-this-town-video-ai · oakgen.ai/blog/in-this-town-roblox-meme-ai-video · virlo.ai/trends/in-this-town-roblox-story · atlascloud.ai/hi/blog/tips/huss-huss-huss.md

## Lo que NO se pudo hacer (honesto)
- El video de referencia que mandó Felipe (15,7 MB) no se pudo analizar: el conector de Gmail limita a 12 MB y la descarga alternativa por Composio apunta a un host que la red de esta sesión bloquea. Pendiente: que Felipe lo suba al repo (rama aparte o release) o que un ciclo con red abierta lo baje; entonces se mide cuadro por cuadro con `estudio_estilo.yml` y se ajusta la skill.
- No se produjo ningún video Roblox ni se publicó nada (el motor 2D todavía no tiene el módulo de cajas; ver C005).

## Decisiones (el Gerente General decide, Felipe no elige)
- Reglas de IP (regla 7): ni assets/avatares/logos de Roblox ni contenido de @larpniverse ni la canción de la tendencia; personajes, reglas y respiración propios.
- Motor: `motor2d/` en ortográfica; excepción acotada a este estilo: cajas con 3 tonos planos fijos (el "no 3D" del 20/12 se mantiene para el resto).
- Todo es ficción/humor y se aclara; datos reales con fuente (regla 1).
- Voz: perfil `narrador_roblox` = Santiago (`15bJsujCI3tcDWeoZsQP`), alternativa Rada (`HJmys3t5KLr6DUWl0kSe`); elegidas por la ficha (joven, calma, redes sociales), SIN escuchar; se confirma con una sola frase generada antes de la pieza (cupo: la cuenta tenía 9.119 de 124.532 créditos usados el 25/12).
- Prueba: máx. 1 pieza por día; comparar con ≥ 5 piezas contra los Shorts normales antes de escalar.
- Herramientas: VS Code de escritorio no corre en tareas en la nube; se usa editor + shell + Actions (Node, Python, Three.js, Remotion, Blender bpy, ffmpeg, Chrome sin pantalla).

## Ideas iniciales de reglas (originales, para el banco; sin verificar nada del mundo real)
1. "En este pueblo nadie mira el reloj… porque el reloj te mira a vos." 2. "En este pueblo el ascensor solo sube… excepto yo." 3. "En este pueblo todos dicen la verdad los martes… excepto yo, que soy lunes." (humor absurdo; que cada una tenga escalada de 3 ejemplos).
