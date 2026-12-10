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

## error
M0036 · error · automatizaciones · Video de más de 100 MB no se pudo subir (P008/L003)
   qué: Producir y publicar L003
   falló: El push a la rama publicar falló 2 veces
   causa: GitHub rechaza archivos > 100 MB (pesaba 153 MB)
   solución: ajustar_peso() recodifica a ≤ 95 MB en produce.py
   la próxima: Controlar el peso antes de subir; Windsor también exige ≤ 100 MB
   fuente: produce.py (P008) · registrada 2026-12-10T18:54

