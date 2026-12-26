<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · diseno

## regla
M0094 · regla · diseno · Estilo cine (estudio de @proyecto_atom cuadro por cuadro)
   Felipe autorizó tomar el estilo de ATOM. Todo storyboard nuevo: estilo_visual cine, tema rayosx en escenas 'por dentro', archivo en historia, ocaso en rotación, un protagonista por escena. No se copian personajes, escenas, guiones, voz ni cierre de ATOM (regla 7). Detalle r014.
   fuente: correo 14/12 21:16 · registrada 2026-12-14T21:50
M0173 · regla · diseno · Motor 2D: personaje a color, dibujitos, fondo limpio
   Personaje a color (remera, piel, pantalón); fondo limpio con escenario solo de vez en cuando; 1 dibujito por escena; dibujos animados propios cuando la narración menciona algo que se mueve (diafragma, corazón).
   fuente: correo 22/12 14:01 · registrada 2026-12-22T14:36
M0193 · regla · diseno · Estilo Roblox 'In This Town' como formato adicional
   Sumar videos estética Roblox (In This Town/Huss Huss Huss) sin reemplazar la estrategia; Jarvis investiga e idea solo y puede producirlos y probarlos. Sin assets/avatares de Roblox ni contenido/música de otros creadores. Skill: skills/roblox-in-this-town; orden C005; r021.
   fuente: correo 25/12 02:08 UTC · registrada 2026-12-25T08:06

## preferencia
M0070 · preferencia · diseno · Estilo de referencia @proyecto_atom (adaptado, sin copiar)
   Tema neon para cifras/dinero, Shorts de preguntas cotidianas ¿Por qué...? 30-60 s, gancho en el primer segundo, stickman + 3D con cámara. Detalle r013.
   fuente: correo 13/12 14:45 · registrada 2026-12-13T15:37
M0095 · preferencia · diseno · Método: estudiar videos de referencia sin guardarlos
   estudio_estilo.yml baja videos al runner (yt-dlp o mp4 de la web), mide cortes/cámara/color/subtítulos/voz y guarda solo números; hojas de cuadros en release BORRADOR (los artefactos de Actions no se pueden bajar desde la nube: proxy). Instagram/TikTok/YouTube bloquean; la web de ATOM tiene 12 reels de ejemplo. Borrar borradores con estudio_limpiar.yml.
   fuente: ciclo correo 15/12 · registrada 2026-12-14T21:50

## correccion
M0206 · correccion · diseno · Brazos del personaje mal formados: corregidos
   Arreglados en motor2d/web/personaje.js: hombros a los costados, codo leve, brazos más gruesos. Rige para toda producción nueva.
   fuente: correo 26/12 00:19 ART · registrada 2026-12-26T08:03

## metodo
M0115 · metodo · diseno · Lip-sync del stickman con tiempos de Whisper
   Stickman.jsx prop voz={palabras,lead}: boca abierta por sílaba dentro de [t0,t1] de cada palabra, gestos de brazos/peso/cabeza mientras habla. Video.jsx inyecta _lead y _semilla (hash del id) en cada escena; personajeProps varía forma/piel/pelo/anteojos/ropa por semilla. Probado con stills de S040 (render local con npm ci en render/).
   fuente: correo 16/12 20:16 · registrada 2026-12-16T20:48

