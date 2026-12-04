# r005 · Voces nuevas, tema argentino, explicativos largos y gancho (04/12/2026)

Origen: dos correos de Felipe (04/12, 00:55 y 01:21 hora UTC; 21:55 y 22:21 del 03/12 en Argentina).

## 1. Voces
- Felipe mandó 10 audios. La principal explicativa es **Charon**. Se usan como referencia de clonación en Chatterbox (gratis, sin claves). No se usa la API de Gemini (necesitaría una clave y podría cobrar).
- Usables ya (9-12 s de audio): charon, sulafat, achernar, vindemiatrix, gacrux, despina. Referencias de solo 2-3 s: orus, algieba, fenrir (calidad incierta). `achird-sample.mp3` llegó cortado (11 KB, no se puede leer): hay que pedir que lo reenvíe.
- Riesgo: Chatterbox imita el timbre y el ritmo de la referencia, no copia la voz exacta de Gemini. Se pidió una prueba de oído (workflow "Prueba de voces", job V004) para que Felipe confirme.
- El cambio rige para piezas nuevas; las ya producidas y programadas no se vuelven a grabar.

## 2. Categoría H · Datos argentinos
8 ideas nuevas en el banco (I031-I038), sin ningún dato verificado todavía. Mezcla: aprox. 1 de cada 5 piezas.

## 3. Explicativos de 13:00 o más
- R02 admite `tipo_largo: explicativo` entre 780 y 1200 s. Tope de 20:00 porque L002 (354 s) tardó 4.379 s de máquina (12x); 1.200 s ≈ 4 h, dentro de las 5 h de Actions. Si Felipe quiere más de 20 min hay que partir la producción en dos tandas (queda como mejora).
- Máximo 1 por semana, en lugar de un largo normal, para no romper el ritmo de 3 largos y la regla de calidad contra contenido repetitivo de YouTube (ver r001, sección 2).
- Un archivo de 15+ min pesa 80-120 MB: Windsor `upload_video` admite hasta 100 MB; para los explicativos se usa Buffer (descarga desde la rama `publicar`).

## 4. Gancho y retención
- Nuevas reglas en `pipeline/SCHEMA.md`. En el render, el gancho ahora se mueve desde el cuadro 1 (zoom más fuerte y dos golpes de zoom a 1,4 s y 3 s). El primer cuadro (portada) queda igual.
- No hay datos de retención en Windsor para YouTube (informe del 03/12). Cuando existan, el Analista compara por tipo de gancho con >= 5 piezas por tipo.
- Alcance honesto: "estilos visuales más profundos" es un trabajo continuo; este ciclo solo cambió el gancho y fijó reglas. El Director creativo las aplica en los próximos guiones.
