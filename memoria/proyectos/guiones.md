<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · guiones

## regla
M0015 · regla · guiones · Un Short sin largo relacionado no remite al canal
   Nunca decir 'historia completa en YouTube' / 'video completo en el canal' si el Short no tiene largo_relacionado (R15).
   fuente: correo 07/12 03:12 · registrada 2026-12-10T18:54
M0058 · regla · guiones · Marcar 1-2 *palabras clave* por escena en la narración
   El Guionista pone *asteriscos* en 1-2 palabras clave de cada narracion (dato, cifra, sorpresa). tts.py los quita; ritmo.py hace golpe de zoom + ding + resaltador ahí.
   fuente: correo 12/12 20:56 · registrada 2026-12-12T21:12
M0116 · regla · guiones · Guiones dinámicos y divertidos (r016)
   Todo guion nuevo: voz de amigo curioso que no puede creer lo que cuenta; >=5 de 7 herramientas (segunda persona, comparación visual, escalada, humor ligero, reacción, giro, remate); curva gancho-pregunta-comparación-giro-remate; meta.guion_vivo y guion_check.py -> GUION OK antes de subir el pedido; 7.ª pregunta de control de calidad: ¿dan ganas de verlo y compartirlo? Humor en el tono, nunca en los datos.
   fuente: correo 16/12 22:11 · registrada 2026-12-16T22:34
M0157 · regla · guiones · Sistema viral autónomo de 6 fases (r020)
   Jarvis investiga, elige (puntaje automático entre 10 preguntas), guioniza ~30 s (enganche+sencillo+pregunta final), investiga y USA referencias visuales, produce, controla con 7 preguntas y aprende (aprendizaje.py: sistema_viral, pregunta_tipo). Felipe no elige nada. meta.viral + viral.py check -> VIRAL OK antes de subir el pedido. Datos verificados con fuente igual (regla 1).
   fuente: correo 21/12 01:00 · registrada 2026-12-21T08:03

## preferencia
M0014 · preferencia · guiones · Shorts = serie de datos curiosos
   Cortos de datos curiosos de cualquier tema (categoría H 'Datos argentinos' en ~1 de cada 5 piezas; nunca dos largos seguidos de H). Largos: tema a elección del Director. Máx. 1 tráiler de largo por día, mismo tema, después del estreno.
   fuente: correos 04/12 01:21, 05/12 11:12, 07/12 03:12 · registrada 2026-12-10T18:54
M0016 · preferencia · guiones · Gancho al máximo
   Gancho de 5 s, 3 ganchos por pieza en meta.gancho, cero introducción, bucle abierto, interrupción de patrón cada 3–4 s en Shorts, re-gancho cada 60–90 s en largos, cierre en bucle.
   fuente: correos 03/12 y 04/12 00:55 · registrada 2026-12-10T18:54

## conocimiento
M0086 · conocimiento · guiones · Verificación: fuentes que se citan entre sí no cuentan doble
   Vitel toné: El Cronista y El Observador comparten párrafos y Wikipedia cita a El Observador; Artusi 1891 aparece en una sola fuente con dudas. Se usa solo lo que coincide y se deja afuera lo no confirmado. Precios 2,99: sin acceso al texto completo de Anderson y Simester, no se usan cifras de ventas del catálogo.
   fuente: ciclo Producción 14/12 · registrada 2026-12-14T08:00

## decision
M0043 · decision · guiones · Verificación de datos en paralelo con subagentes
   Para largos, un verificador por pieza con la lista de afirmaciones numeradas; devuelve CONFIRMADO/CORREGIDO/NO VERIFICABLE con cita y URL abierta. Lo no verificable se saca del guion (ej. 'la más valiosa de Europa', envergadura de la centolla).
   fuente: ciclo Producción 11/12 · registrada 2026-12-11T08:09
M0064 · decision · guiones · Datos en disputa entre fuentes: se omiten o se dicen en forma general
   S029 birome: llegada a Argentina (1940 vs 1943), fecha de la patente argentina (10 vs 17/06/1943), año de compra de Bich y cifra de la RAF difieren entre fuentes → 'a comienzos de los cuarenta', 'en 1943 presentaron la patente', sin año ni cifra. Mismo criterio para distancias aproximadas (Yamaguchi 'unos 3 km') y estimaciones ('se estima que unas 165').
   fuente: ciclo Producción 13/12 · registrada 2026-12-13T08:05
M0065 · decision · guiones [HIPÓTESIS] · Elegir cortos con gancho de persona o cuerpo
   Según t005 (Shorts 02-09/12) rinden más los ganchos de persona o cuerpo y menos los de economía y números: P025 suma S028 cosquillas (cuerpo) y S031 Yamaguchi (persona). Conclusión firme cuando haya >= 5 piezas comparables.
   fuente: ciclo Producción 13/12 · registrada 2026-12-13T08:05
M0098 · decision · guiones · Primeros Shorts con estilo cine (S036-S039)
   P028 estrena estilo_visual cine con temas por escena (rayosx en mecanismos, archivo en momentos históricos, ocaso en S036). Si el origen de un tema se discute (truco), el guion no afirma un origen y lo dice en la descripción.
   fuente: ciclo Producción 15/12 · registrada 2026-12-15T08:09
M0178 · decision · guiones · viral.py acepta la siguiente del ranking
   El control exigía siempre la n.º 1 del descubrimiento, aunque ya tuviera pieza. Ahora acepta la siguiente solo si todas las de mayor puntaje total ya tienen pieza; en empate exige fase1.desempate. Sigue la orden del 21/12 (se pasa a la siguiente del ranking).
   fuente: ciclo Producción 23/12 · registrada 2026-12-23T08:08
M0207 · decision · guiones [HIPÓTESIS] · Variar giros y cierres: S057 y S058 sin 'ojo'
   Desde el 26/12 (punto 7 de data/ceo/ideas.md): evitar 'pero ojo' como giro y rotar cierres. S057 cierra con desafío en casa, S058 con elegir entre dos opciones. guion_check avisa 'pocos conectores' pero no frena: es a propósito.
   fuente: ciclo Producción 26/12 · registrada 2026-12-26T08:11

## metodo
M0041 · metodo · guiones · R15 detecta 'en el canal' aunque sea un lugar
   La regex de R15 marca 'en el canal' (p. ej. 'en el canal Beagle'). En Shorts sin largo_relacionado escribir 'del canal Beagle'/'aguas del canal'. Revisar con la misma regex antes de subir el pedido.
   fuente: ciclo Producción 11/12 · registrada 2026-12-11T08:09
M0049 · metodo · guiones · Fuentes cortas en escenas numero de Shorts
   En 9:16 el stickman de la derecha puede tapar el final de la línea 'Fuente:' del recuadro de número (S025 s05). Usar fuentes de 24 caracteres o menos en escenas numero; la cita completa va en la descripción.
   fuente: ciclo Producción 12/12 · registrada 2026-12-12T08:00

