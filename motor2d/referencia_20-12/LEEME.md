# Prototipo del 20/12 (chat con Felipe) · base técnica del motor 2D

Escena "¿Y si la Luna desapareciera?" hecha con las 3 herramientas. ES 3D: sirve de base técnica (cómo filmar Three.js cuadro a cuadro con Node, cómo armar escenas con bpy, contornos, portada con texto), NO como estilo final. El motor 2D se hace con cámara ortográfica y colores planos (ver research/r019_motor_2d.md).

- escena_luna_3d.template.html: escena Three.js animada (6 s), `renderAt(t)` determinista, modo `?film=1`. `__THREE_URL__` = ruta de three.module.js.
- filmar.mjs: Node + Playwright + Chrome (`/usr/bin/google-chrome`, SwiftShader) que captura cada cuadro. Medido: 180 cuadros 1080x1920 en 48 s con 2 núcleos.
- escena_luna.py: escena hecha con bpy (Cycles CPU), contorno de casco invertido visible solo para la cámara.
- portada.py: título con Anton sobre un render (vertical u horizontal).
- fotogramas_threejs.jpg, portada_blender_9x16.jpg, miniatura_blender_16x9.jpg: cómo se vio.
