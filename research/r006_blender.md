# r006 · Blender en la producción (05/12/2026)

**Pedido de Felipe (correo 05/12, 01:20):** usar Blender, JavaScript, Node.js y/o Three.js para hacer los videos, profundizando sobre todo en Blender.

## Qué se hizo
- `pipeline/blender3d.py`: genera escenas 3D con Blender 4.5 (módulo oficial `bpy` de PyPI, libre y gratis). 8 presets: planeta, ciudad, dinero, cohete, campo, cerebro, reloj, grafico. Cámara animada y objetos en movimiento en todos.
- Estilo: sombreado plano "low-poly" (3 tonos por cara según su orientación, sin luces que hagan ruido) + contorno de tinta (casco invertido) y cielo degradado. Usa las paletas de los temas flat, stickman y noche, así combina con el resto del video.
- Render: Cycles en CPU, 3 muestras, 720p a 15 cuadros/s (el MP4 sale a 30 cps). Medido en Actions (05/12, release blender-muestras): ~50 s por clip de 4 s, o sea ~12 s de máquina por segundo de 3D. Un clip de 10 s ≈ 2 min.
- Integración: storyboard `fondo3d` / `escena3d` → `produce.py` (paso `fondos_3d`, antes del render) → Remotion usa el clip como fondo (`OffthreadVideo`) y dibuja encima textos, stickman, íconos y subtítulos. Probado de punta a punta en la nube con un Short de prueba (gancho sobre lluvia de monedas 3D + planeta 3D).
- Topes para no pasar los 300 min de Actions: 120 s de 3D por largo, 30 s por Short. Si Blender falla, la escena usa el fondo plano y queda un aviso.
- `produce.yml` instala Blender en un entorno aparte (`~/bpy`, con caché) para no romper la voz (Chatterbox/torch).
- `blender_muestras.yml` publica la hoja de muestras en el release `blender-muestras`.

## Límites reales
- La computadora de Felipe: las tareas programadas corren en la nube y no pueden usar sus programas ni la extensión de Blender de su Claude de escritorio. Se usa el mismo Blender, pero en GitHub Actions (costo cero). Si algún día se quiere usar su PC, habría que activar "Requerir esta computadora" en la tarea y dejarla prendida; no hace falta para producir.
- EEVEE (render en tiempo real) necesita placa de video; en Actions no hay, por eso Cycles en CPU con sombreado plano.

## Próximos pasos (Especialista en animación)
- Más presets por categoría (asado/parrilla y mapa de Argentina para la categoría H; volcán, océano, dinosaurio, cuerpo humano).
- Stickman 3D animado (rig simple) para escenas de personaje.
- Three.js dentro de Remotion (`@remotion/three`) para gráficos 3D de datos con cifras exactas.
- Comparar retención de piezas con y sin 3D cuando haya ≥ 5 comparables (regla de mejora continua).
