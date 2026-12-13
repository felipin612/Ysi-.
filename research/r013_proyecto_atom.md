# r013 · "Proyecto ATOM" (Instagram) y búsqueda de código libre en GitHub

Pedido de Felipe: correo "IMPORTANTE", 13/12 13:53 ART: buscar en Instagram la cuenta "proyecto atom" y luego buscar si hay código libre de esa skill en GitHub para instalarla.

## Qué es
- Cuenta de Instagram: @proyecto_atom (https://www.instagram.com/proyecto_atom/). Instagram no se puede leer sin sesión desde la nube; lo que sigue sale de su web oficial.
- Web: https://proyectoatom.lat/ (leída 13/12/2026). Producto digital PAGO: una carpeta (.zip) de instrucciones y herramientas que se abre en la app de escritorio de Claude o ChatGPT; con un tema en una frase arma un reel vertical (guion, escenas dibujadas, animación, voz y subtítulos). Mascota "Atomín"; estilos ATOM, Cine Nocturno, Datos Neón, Stickman y PS1.
- Según su propia web (no verificado): "+66 millones de vistas y +142 mil seguidores en 6 semanas", 126 reels, datos al 5/12/2026.
- Precio: ATOM Pro 27,90 USD y ATOM Élite 29,90–37 USD, pago único, sin devolución. Requiere además Claude Pro / ChatGPT Plus (~20 USD/mes) y una clave de ElevenLabs para la voz.
- Licencia personal: "No está permitido revender, compartir ni redistribuir los archivos." No es código abierto.

## GitHub
- Búsqueda de repositorios ("proyecto atom", "proyecto_atom", "proyectoatom", "atomin reel"): ningún repositorio oficial ni libre de ATOM. Solo proyectos escolares sin relación (editor Atom, juegos de átomos).
- Una copia filtrada, si apareciera, NO se instala: viola su licencia y la regla 7 (no copiar a otros creadores).

## Decisión
- No se compra (regla 3: costo cero) ni se instala.
- La productora ya hace lo mismo gratis: guion + verificación, voz clonada con Chatterbox, Remotion + Blender, stickers/ilustraciones, subtítulos dinámicos, estilos flat/stickman/noche.
- Uso permitido: estudiar sus reels públicos como referencia de tendencia (formato, ritmo, gancho, duración), sin copiar guiones ni dibujos. Lo hace el Investigador de tendencias en la próxima t###.

## Adaptación de su estilo (correo de Felipe 13/12 14:45 ART: "utilice su estilo y voces de referencia para los próximos videos")
Fuente: https://proyectoatom.lat/ (leída 13/12; /estilos, /voces, /ejemplos y /preguntas-frecuentes devuelven la misma home). Sus reels no se pudieron ver (Instagram pide sesión).
Lo que su web dice de su estilo:
- 5 estilos: ATOM ("dibujado, con luz y color"; ciencia, cuerpo, naturaleza, curiosidades), Cine Nocturno (documental de noche en 3D), Datos Neón ("gráficos que se dibujan solos y cifras en neón"; dinero y comparaciones), Stickman ("muñecos de palitos en un mundo 3D de caricatura"; «¿por qué…?» y «¿qué pasaría si…?»), PS1 (bloques 3D retro).
- Formato: reels verticales de 30–60 s, "gancho en el primer segundo", subtítulos palabra por palabra, "escenas en 3D, cámara que se mueve", datos de fuentes reales.
- Temas de sus reels más vistos (según su web): preguntas cotidianas del cuerpo y la vida diaria ("¿Por qué el brazo se levanta solo?", "¿Hay que calentar el auto antes de manejar?", "¿Afeitarte hace que te salga más barba?").

Qué adoptamos (versión propia, sin copiar guiones, dibujos, paletas ni textos):
1. Ya lo teníamos: stickman a color + escenas 3D de Blender con cámara que se mueve, tema noche (≈ documental nocturno), subtítulos palabra por palabra (edición dinámica del 12/12), gancho en el primer segundo, datos con fuente.
2. Nuevo tema `neon` (render/src/themes.js): ciudad nocturna violeta profundo con acentos cian/magenta; las cifras de las escenas `numero` brillan con halo. Uso: Shorts de dinero, comparaciones y cifras. Blender usa la paleta `noche` para este tema.
3. Banco de ideas de Shorts: más preguntas cotidianas "¿Por qué…?" / "¿Es cierto que…?" / "¿Qué pasaría si…?" sobre cuerpo, salud cotidiana, autos, hogar y objetos de uso diario, con respuesta verificada y sorprendente. Duración 30–60 s (la nuestra ya ronda 43–47 s).
4. Rotación de temas en Shorts: flat, stickman, noche y neon (neon cuando el dato principal es una cifra o comparación).

Voces: su web no dice qué voz usan (solo "una clave de ElevenLabs"). NO se clona la voz de sus reels: sería copiar a otro creador (regla 7) y usar una voz ajena sin permiso. Alternativa ofrecida a Felipe: (a) seguir con Nahuel o (b) elegir una voz latina neutra de la biblioteca pública de ElevenLabs (preview gratis, 0 créditos, clon Chatterbox, como V008) con muestras para su aprobación.

## 13/12 (correo de Felipe ~15:50 ART): "usá la voz que usa ATOM" + "¿qué plan de ElevenLabs necesitaríamos?"
Datos de su Instagram (12 publicaciones públicas leídas con Composio/ScrapeCreators, costo USD 0,0018): reels de 40–76 s; los dos más vistos "¿Por qué el brazo se levanta solo…?" (≈21 M de reproducciones, 76 s) y "¿Hay que calentar el auto antes de manejar?" (≈16,9 M, 64 s); los recientes son consejos cotidianos de autos y casa ("Cómo…"), 50–62 s, con 4–9 mil reproducciones. Español latino neutro con "tú" (bota, llanta, caño, hornilla). Ninguna leyenda dice qué voz usan.
- Voz: no se puede saber qué voz de ElevenLabs usan (ni su web ni sus leyendas lo dicen) y NO se clona la voz grabada en sus reels (regla 7, voz ajena sin permiso). Si Felipe conoce el nombre de la voz de la biblioteca de ElevenLabs que usan, esa voz de biblioteca sí se puede usar (es de ElevenLabs, no de ellos). Alternativa: elegir una voz latina neutra de la biblioteca pública, con muestras.
- Nuestro consumo (medido en los guiones): Short ≈ 790 caracteres de narración; largo reciente ≈ 12.800. Mes: 60 Shorts ≈ 48 mil + 13 largos ≈ 166 mil = ≈ 214 mil caracteres (≈ 250 mil con regrabaciones).
- Planes ElevenLabs (https://elevenlabs.io/pricing, leído 13/12/2026): Free 0 USD/10 mil créditos (sin licencia comercial); Starter 6 USD/30 mil (1.er mes 1 USD, licencia comercial); Creator 22 USD/121 mil (1.er mes 11 USD); Pro 99 USD/600 mil; Scale 299 USD/1,8 M. Texto a voz: 1 crédito por carácter (Multilingual v2, v3, v4); por API, Turbo/Flash 0,5 crédito.
- Recomendación: todo (Shorts + largos) con voz de calidad → Pro (99 USD/mes). Solo Shorts → Creator (22 USD/mes, ~58 mil de 121 mil). Todo con Flash/Turbo (calidad menor) ≈ 125 mil créditos → Creator justo, sin margen. Mientras Felipe no autorice un gasto, seguimos con Chatterbox (gratis).
