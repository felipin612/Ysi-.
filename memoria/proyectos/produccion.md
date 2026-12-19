<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->

# Memoria · produccion

## conocimiento
M0139 · conocimiento · produccion · Fuegos artificiales: fuentes discrepan en cobre y sodio
   Northeastern (2017) dice 'copper burns green' y 'sodium burns orange'; The Conversation (2019) y PBS NOVA (2022) dicen cobre azul y sodio amarillo (bario verde). Se usó la versión de dos fuentes (S046).
   fuente: verificación S046 19/12 · registrada 2026-12-19T08:05

## error
M0047 · error · produccion · gancho 5,06 s y 15 palabras (máx. 5,5 s y 14)
   qué: Pedido P023 (L008, largo 18/12) con GATE FAIL R06
   falló: gancho 5,06 s y 15 palabras (máx. 5,5 s y 14)
   causa: El gancho del guion supera el límite; el reintento automático no cambia el texto
   solución: Pendiente: el Guionista acorta el gancho y se resube P023 en el ciclo 12/12 08:00 (no se editó en el ciclo de informe porque cambia la voz ya generada)
   la próxima: Antes de subir un pedido de largo, validar R06 del gancho (≤5,5 s y ≤14 palabras)
   fuente: data/events 11/12 16:50 ART · registrada 2026-12-11T19:26
M0099 · error · produccion · R04: pico -0,9 dBFS en S038 tras capa SFX
   qué: Producir S038 (P028)
   falló: GATE FAIL R04: pico -0,9 dBFS (máx -1,0)
   causa: El limitador de capa_sfx.py a -1,9 dBFS se aplica antes del AAC y la codificación sube los picos
   solución: Limitador bajado a -3 dBFS (0.71) en capa_sfx.py; rules.json sin tocar
   la próxima: Dejar ≥ 2 dB de margen entre el limitador y el tope de R04 cuando después se codifica en AAC
   fuente: ciclo Producción 15/12 · registrada 2026-12-15T09:03
M0107 · error · produccion · R04: silencio largo por escena con mínimo alto y voz corta
   qué: Producir S041 (P029)
   falló: GATE FAIL R04: silencio de 2,7 s
   causa: Escena 'comparacion' (mínimo 4,5 s, MIN_DUR de assemble.py) con una frase de 1,8 s
   solución: Cambiar la escena a 'texto' (mínimo 2,5 s) sin regenerar la voz
   la próxima: En Shorts, escenas barras/linea/comparacion (4,5 s) o lista/iconos (4 s) necesitan narración de ≥ 3,5 s; si la frase es corta, usar texto/personaje/numero
   fuente: ciclo Producción 16/12 · registrada 2026-12-16T08:18
M0122 · error · produccion · Ritmo: escena s08 de 8,6 s (máx. 6 s en Shorts)
   qué: Producir S042 (P031)
   falló: Ritmo: escena s08 de 8,6 s (máx. 6 s en Shorts)
   causa: Frase de 24 palabras en una sola escena
   solución: Dividir en 2 escenas y generar 2 tomas nuevas con el conector
   la próxima: Antes de bajar las tomas, medir con ffprobe: toda toma de Short > 6,5 s se divide ANTES de subir el pedido (las de 6,1-6,6 s pasaron). Frases de Shorts ≤ 18 palabras.
   fuente: ciclo Producción 17/12 · registrada 2026-12-17T08:15
M0127 · error · produccion · Texto de gancho largo se corta en 9:16
   qué: Gancho de S045 'Pierna *desconectada*'
   falló: En la hoja de control salía 'PIERNA DESCONECTAD' (cortado en el borde derecho) aunque pasó GATE PASS
   causa: Palabra de 12 letras en el tamaño gigante del gancho no entra en el ancho 9:16
   solución: Texto cambiado a 'Pierna *apagada*' y re-render P033 con la misma voz (0 créditos)
   la próxima: En ganchos 9:16 evitar palabras de más de ~10 letras en el texto gigante; mirar siempre la hoja de control aunque haya GATE PASS
   fuente: ciclo Producción 18/12 · registrada 2026-12-18T08:30
M0140 · error · produccion · Stickers automáticos fuera de contexto
   qué: None
   falló: None
   causa: None
   solución: None
   la próxima: None
   fuente: ciclo Producción 19/12 · registrada 2026-12-19T08:42

## metodo
M0100 · metodo · produccion · Limitador -3 dBFS resolvió R04 (P028)
   Con el limitador de capa_sfx en 0.71, S038 quedó en -1,7 dBFS y S039 en -2,8 dBFS, sonoridad -15,1 LUFS sin cambios. El reintento reutiliza las piezas que ya pasaron.
   fuente: ciclo Producción 15/12 · registrada 2026-12-15T09:45
M0121 · metodo · produccion · Escenarios válidos e íconos faltantes
   escenario solo: ciudad, campo, espacio, interior, laboratorio, antiguo, abstracto (casa/playa no existen). No hay ícono ni sticker de mosquito, ventilador ni pochoclo: I075/I074/I076 necesitan dibujo nuevo (Especialista en animación) antes de producirse.
   fuente: ciclo Producción 17/12 · registrada 2026-12-17T08:07

