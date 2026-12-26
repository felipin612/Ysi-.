<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · automatizaciones

## regla
M0008 · regla · automatizaciones · Reintentos con límite
   Máximo 2 reintentos por pedido/publicación; después evento error y aviso en el informe (o alerta si es crítico).
   fuente: CLAUDE.md (reglas que nunca se rompen, 02/12) · registrada 2026-12-10T18:54

## preferencia
M0032 · preferencia · automatizaciones · Herramientas libres sin pedir permiso
   Blender, Node.js, Three.js, Remotion, ffmpeg y librerías npm/pip se usan sin pedir autorización, en Actions o la nube, con costo cero y todo pasa por GATE.
   fuente: correo 03/12 · registrada 2026-12-10T18:54

## conocimiento
M0215 · conocimiento · automatizaciones · GATE R10 y la ficción
   R10 exige la palabra Fuentes en la descripción. En piezas de ficción (pueblo de bloques) se escribe 'Fuentes: historia original de ¿Y SI...?, sin datos del mundo real.' No se toca rules.json.
   fuente: ciclo Producción 26/12 · registrada 2026-12-26T08:32

## error
M0036 · error · automatizaciones · Video de más de 100 MB no se pudo subir (P008/L003)
   qué: Producir y publicar L003
   falló: El push a la rama publicar falló 2 veces
   causa: GitHub rechaza archivos > 100 MB (pesaba 153 MB)
   solución: ajustar_peso() recodifica a ≤ 95 MB en produce.py
   la próxima: Controlar el peso antes de subir; Windsor también exige ≤ 100 MB
   fuente: produce.py (P008) · registrada 2026-12-10T18:54
M0044 · error · automatizaciones · Guardado de produce.yml trabado por cambios sin preparar
   qué: Paso 'Guardar resultados' de produce.yml (run 48770410769)
   falló: git pull --rebase falló 5 veces: 'You have unstaged changes'; resultados solo en el release resultados-<run> y la continuación de L008 no se disparó
   causa: build_index.py modifica archivos fuera del git add (docs/, memoria/) antes del commit
   solución: git checkout -- . tras el commit preparado y pull --rebase --autostash; resultados restaurados desde el release
   la próxima: Si una run de Producción falla en 'Guardar resultados', bajar el tgz del release resultados-<run> (gh api releases/assets con Accept octet-stream) y restaurar jobs/data antes de reintentar
   fuente: ciclo Vigilancia 11/12 tarde · registrada 2026-12-11T15:19
M0159 · error · automatizaciones · spawn ffmpeg ENOENT
   qué: Workflow motor2d_prueba (run 50786524869)
   falló: spawn ffmpeg ENOENT
   causa: ubuntu-latest no trae ffmpeg
   solución: apt-get install ffmpeg en el workflow
   la próxima: Todo workflow nuevo que filma o mezcla audio instala ffmpeg como produce.yml
   fuente: ciclo Producción 21/12 · registrada 2026-12-21T08:08

