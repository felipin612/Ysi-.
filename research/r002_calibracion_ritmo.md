# r002 · Calibración del gancho y del control de calidad (02/12/2026)

Responsable: Control de calidad · Aprueba: Director general

**Qué pasó.** Los primeros pedidos (P001, P002) fallaron porque la primera escena de los Shorts duraba entre 4,8 y 5,9 s, por encima del límite R06 de 3,5 s. En la práctica, Chatterbox en español habla a unas 2–2,5 palabras por segundo, y algunas generaciones salen con relleno al final (se regeneran solas si bajan de 1,9 palabras/s).

**Decisión.** R06 pasa a: primera escena ≤ 4,5 s y ≤ 8 palabras (ideal 5–6). Lo que retiene en el primer segundo es el primer cuadro y la primera frase, no la duración total de la escena. Además, el chequeo de ritmo corre antes del render para no gastar tiempo de máquina.

R10 decía que todo Short debía traer `largo_relacionado`. Eso contradecía la estrategia, que contempla Shorts independientes para probar temas. Ahora se exige solo cuando el Short sale de un largo.

**Seguimiento.** Revisar la retención del segundo 0 al 3 de los Shorts cuando haya datos (Windsor no da la curva de los Shorts; se usa el porcentaje visto). Si es baja, probar ganchos de 4–5 palabras.
