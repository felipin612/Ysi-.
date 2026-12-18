# r017 · Estrategia viral: hook, retención, interrupción, loop, compartibilidad y aprendizaje por técnica

Orden de Felipe: correo del 18/12/2026 00:55 ART ("nueva estrategia integral de producción, edición y optimización…
para YouTube Shorts, Instagram Reels y TikTok"). Rige para todo guion nuevo desde el 18/12 (Shorts primero; en largos,
el mismo criterio por capítulo). Las piezas ya producidas no se rehacen. Complementa (no reemplaza) r005 (gancho),
r012 (edición dinámica), r015 (calidad) y r016 (guion vivo).

## Qué ya cumplía el sistema (antes del 18/12)
- 3 ganchos por pieza con tipo (`meta.gancho`, r005), cero introducción, bucle abierto y dato fuerte después de la mitad
  (como regla escrita, sin control automático), cierre en bucle (escrito, sin control).
- Edición del gancho: portada como primer cuadro, golpe de zoom ~1,5 s, subtítulos palabra por palabra con la *clave*
  resaltada, impacto de SFX solo en el gancho y "ding" máx. cada 6 s, un cambio visual cada 2–3 s (r012, r015).
- Guion vivo (r016): segunda persona, escalada, giro, remate para compartir, `guion_check.py`.
- Estadísticas diarias de Windsor por plataforma (`data/stats/`), informe a las 20:00.

## Qué faltaba y se cambió (18/12)
1. **HOOK evaluado, no solo elegido.** `meta.gancho` ahora exige: ≥ 4 candidatos (elegido + 3 alternativas de tipos
   distintos), `evaluacion` con puntaje 1–5 de cada candidato en las 4 primeras preguntas de Felipe y `mejora` (5.ª:
   "¿se puede hacer todavía más impactante?" → qué se cambió). El elegido tiene que ser el de mayor puntaje y sacar
   ≥ 16/20; si ninguno llega, se escriben más. Además el gancho tiene que ser la 1.ª frase dicha (≤ 14 palabras, ideal
   ≤ 10 = 1–2 s), con palabra *clave* y sin arranques predecibles ("¿Sabías que…?", "dato curioso", "te voy a contar").
   - Preguntas (1–5): **frena** (¿detiene a alguien que desliza rápido?), **curiosidad** (¿obliga a escuchar la
     siguiente frase?), **sorpresa** (¿es distinto de lo que se suele escuchar?), **necesidad** (¿hace que necesite la
     respuesta?) y **mejora** (texto).
   - Tipos a rotar y comparar: pregunta intrigante, afirmación sorprendente, dato inesperado, situación difícil de
     creer, contradicción, cifra enorme, promesa con giro.
2. **RETENCIÓN + INTERRUPCIÓN DE EXPECTATIVA** en `meta.retencion`: `estructura` (nombre corto de la forma narrativa,
   p. ej. "respuesta parcial + pregunta nueva", "mito → verdad", "cuenta regresiva", "canción: estrofa-estribillo-quiebre"),
   `preguntas_abiertas` (≥ 2, textuales de la narración), `revelaciones` progresivas (≥ 2, textuales),
   `dato_mas_fuerte_escena` (nº de escena; tiene que estar en la 2.ª mitad) e `interrupcion` (dónde se corta lo
   previsible: cambio de ritmo, giro o pregunta nueva cuando el espectador cree que ya entendió). Técnica preferida:
   responder a medias y abrir una pregunta más intrigante.
3. **LOOP** en `meta.loop`: `{"aplica": true, "como": "…"}` (la última frase retoma palabras/idea de la primera, el
   control lo mide) o `{"aplica": false, "motivo": "…"}` cuando forzarlo perjudica la claridad.
4. **COMPARTIBILIDAD** en `meta.compartible`: `tipo` (dato_sorprendente | debate | emocion | util | dificil_de_creer |
   identificacion), `motivo` y `a_quien` ("a quién se lo mandaría el espectador"). Con `remate` de r016.
5. **Duración según contenido**: se corta todo segundo que no sume; los datos de duración se miden por plataforma (abajo).
6. **Edición al servicio del gancho**: sin cambio de código; se mantiene lo de r012/r015 y el control avisa si la 1.ª
   escena no marca *clave*.

Control: `python pipeline/guion_check.py storyboard media/<ID>/storyboard.json` → `GUION OK` (ahora incluye estos
6 puntos). No se "rellenan" campos: lo declarado en preguntas, revelaciones y loop tiene que estar en la narración.

## Cómo se mide (memoria de aprendizaje)
`python pipeline/aprendizaje.py` (ciclo de las 19:30, después del snapshot de Windsor) cruza cada publicación con sus
técnicas y escribe `data/aprendizaje/<fecha>.json|md`. Agrupa por tipo de gancho, gancho con pregunta sí/no, loop,
estructura, compartibilidad, duración, guion vivo, estilo visual y categoría, por plataforma:

| Señal | YouTube Shorts | TikTok | Instagram Reels |
|---|---|---|---|
| Gancho | — | segundos vistos | % que se va en 3 s |
| Retención / final | % visto medio | % que llega al final | tiempo medio |
| Repetición (loop) | — | vistas ÷ alcance | vistas ÷ alcance |
| Compartir | — | compartidos c/1000 | compartidos y guardados c/1000 |

Regla: CONCLUSIÓN solo con ≥ 5 publicaciones por grupo (CLAUDE.md, mejora continua); con menos es PISTA para
experimentar, nunca regla. Las conclusiones se registran en la memoria de Jarvis (`memoria.py agregar --tipo
preferencia --proyecto guiones`) y se resumen en el informe; no se repite a ciegas lo que funcionó una vez: cada
semana al menos 1 de cada 4 Shorts prueba un tipo de gancho o estructura poco usado.

### Línea de base (snapshot 17/12, 29 Shorts, piezas anteriores a esta orden)
- YouTube Shorts: mediana 1.033 vistas, 44,95 % visto medio (23 publicaciones).
- TikTok: mediana 353 vistas, 9,6 s vistos, 6,5 % llega al final; compartidos c/1000 = 0 (10 publicaciones cruzadas).
- Instagram: mediana 126 vistas, 42,6 % se va en los primeros 3 s, 1,13 vistas por persona alcanzada, compartidos = 0 (23).
- Primeros hallazgos (17/12): en TikTok los ganchos de "contradicción" rinden menos que el resto (6,5 → 2,9 % llega al
  final, n = 5 vs 5: conclusión débil, justo en el mínimo); Shorts de 45–60 s retienen algo mejor que los de 30–45 s
  en TikTok (n = 5 vs 5). Pistas (pocos datos): ganchos con pregunta y "promesa con giro" mejor; categoría H fuerte en TikTok.

### Objetivos para medir la mejora (comparar las primeras ≥ 10 piezas r017 contra esta línea de base)
- Instagram: bajar el % que se va en 3 s de 42,6 % a ≤ 35 %.
- TikTok: subir el % que llega al final de 6,5 % a ≥ 10 % y los segundos vistos de 9,6 a ≥ 12.
- YouTube Shorts: subir el % visto medio de 45 % a ≥ 55 %.
- Compartidos: pasar de 0 a ≥ 2 por cada 1000 vistas en TikTok e Instagram.
- Repetición: > 1,2 vistas por persona en los Shorts con loop.
