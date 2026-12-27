# r022 · Pueblo de bloques en 3D (orden C006, 27/12/2026)

Felipe pidió el 26/12 que el estilo Roblox sea completamente en 3D, dure casi un minuto y mezcle preguntas con "En este pueblo…".

## Qué se hizo
- Módulo nuevo `motor2d/web/estilos/bloques3d.js`: Three.js en perspectiva, sol con sombras suaves, pueblo y personajes propios. Se activa con `"estilo_visual": "bloques3d"`.
- La historia se escribe con datos en el storyboard (cámara, actores, luces, ojo del reloj): la próxima pieza no necesita código nuevo si usa los mismos lugares.
- Primera pieza: S062, "En este pueblo está prohibido mirar el reloj" (16 escenas). Reemplaza a S059, retirada sin publicar.
- Portada con un cuadro del propio motor, sin gastar créditos (`imagen` en `Miniatura.jsx`).

## Lo aprendido
- Los párpados y el iris tienen que ser casquetes de la misma esfera: como discos planos atravesaban el ojo.
- Con lente vertical de 45 a 60° el ancho visible es la mitad del alto: los letreros y dos personajes entran recién a 13 unidades de distancia.
- La luz cálida cercana quemaba las pieles de noche: se bajó de 260 a 170 y se aclaró el tono.
- El audio del "huss" de Felipe trae dos grupos de tres golpes en 1,8 s. Con tres "huss" se van unos 3 s del minuto.
- El conector de ElevenLabs entrega los tiempos de cada palabra: sirven para sincronizar los gestos antes de producir.

- Filmar cuesta 27 min en Actions y 15 en la sesión. Primer intento rechazado por R11: ninguna escena puede llevar `pausa` menor de 0,22 s.

## Qué falta saber
- Si el 3D rinde más. Hace falta comparar 5 piezas por estilo (C006). Hoy no hay ningún dato propio.
