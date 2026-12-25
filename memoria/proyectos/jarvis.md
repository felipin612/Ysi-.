<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · jarvis

## regla
M0009 · regla · jarvis · Honestidad en el informe
   Nada se declara hecho si no se verificó.
   fuente: CLAUDE.md (reglas que nunca se rompen, 02/12) · registrada 2026-12-10T18:54
M0010 · regla · jarvis · Felipe no interviene
   Felipe no hace tareas manuales (miniaturas incluidas) salvo que sea imposible de otra forma; en ese caso explicar por qué.
   fuente: correo 03/12 · registrada 2026-12-10T18:54
M0011 · regla · jarvis · Corregir errores en el mismo ciclo
   Todo ciclo que detecta un problema (gancho flojo, dato dudoso, retención baja, pedido fallido, hueco en calendario, texto cortado) lo corrige ese mismo ciclo dentro de las reglas y lo cuenta en el informe; solo se pregunta lo irreversible o lo que choca con las reglas.
   fuente: correo 07/12 03:12 · registrada 2026-12-10T18:54

## preferencia
M0033 · preferencia · jarvis · Memoria persistente antes y después de cada tarea
   Antes: python pipeline/memoria.py contexto '<tarea>'. Después: registrar instrucciones nuevas, decisiones, errores y métodos (agregar/error) e indice. Arquitectura en memoria/README.md.
   fuente: correo 10/12 18:00 · registrada 2026-12-10T18:54

## error
M0074 · error · jarvis · mcp Gmail reply y label_thread: 'missing a permission' por 2.º ciclo seguido
   qué: Enviar respuesta pendiente del hilo IMPORTANTE (ATOM, estilo/voces)
   falló: mcp Gmail reply y label_thread: 'missing a permission' por 2.º ciclo seguido
   causa: El conector de Gmail de claude.ai perdió el permiso de envío/etiquetas; Composio no tiene Gmail conectado
   solución: Aviso a Felipe por notificación para que reconecte Gmail; el texto sigue en data/correo/pendiente_2026-12-13_atom.md
   la próxima: Si Gmail rechaza enviar, no rehacer el trabajo: enviar el pendiente guardado apenas vuelva el permiso y avisar por notificación
   fuente: ciclo correo 13/12 15:43 · registrada 2026-12-13T15:43
M0147 · error · jarvis · Marcas de conflicto de git en memoria/registro.jsonl
   qué: memoria.py contexto al empezar el ciclo
   falló: JSONDecodeError: el registro tenía líneas <<<<<<< ======= >>>>>>> y dos M0142
   causa: El commit del informe 19/12 (3ea8707) se rebaseó con conflicto y se subió con las marcas
   solución: Se quitaron las marcas, se conservaron ambas entradas y la del informe pasó a M0146
   la próxima: Antes de commitear registro.jsonl, correr memoria.py contexto (o grep '^<<<<<<<'); en conflictos de .jsonl quedarse con las dos líneas y renumerar la nueva
   fuente: ciclo Producción 20/12 · registrada 2026-12-20T08:12
M0197 · error · jarvis · Gmail MCP limita adjuntos a 12 MB; la URL de Composio apunta a r2.cloudflarestor
   qué: Bajar el video de referencia (15,7 MB) del correo de Felipe
   falló: Gmail MCP limita adjuntos a 12 MB; la URL de Composio apunta a r2.cloudflarestorage.com bloqueado por la red de la sesión
   causa: Límite de tamaño + lista de dominios permitidos de la nube
   solución: Pedir que el archivo llegue al repo o a un host permitido; no se esquiva el bloqueo
   la próxima: Los videos grandes de Felipe no se pueden analizar desde el ciclo de correo; avisarle al responder
   fuente: correo 25/12 02:09 UTC · registrada 2026-12-25T08:06

## metodo
M0072 · metodo · jarvis · Gmail: si pide re-login, reintentar por nombre de herramienta
   13/12 el conector Gmail falló con 'needs you to sign in again'; en el ciclo siguiente volvió a andar sin intervención. Composio también tiene Gmail como alternativa.
   fuente: ciclo Correo 13/12 · registrada 2026-12-13T15:37

## Archivo (reemplazadas, archivadas, vencidas)
- M0073 [archivada] Enviar respuesta pendiente del hilo ATOM
