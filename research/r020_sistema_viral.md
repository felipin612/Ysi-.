# r020 · Sistema de creación viral autónomo (6 fases)

Orden de Felipe: correo del 21/12/2026 01:00 ART ("nuevo sistema de creación de contenido viral basado en la metodología del video que te estoy compartiendo… NO QUIERO TENER QUE HACER NADA MANUALMENTE").
Nota de honestidad: el correo no trae el video ni un enlace (solo el texto del método); se implementó lo que el texto describe. Si Felipe manda el enlace, se contrasta y se ajusta.
Complementa r005, r012, r015, r016, r017 (no los reemplaza): el sistema es la capa de DESCUBRIMIENTO de tema/pregunta y de control final; el guion, la edición y el motor (2D) siguen igual.

## Las 6 fases y quién/qué las ejecuta (todo Jarvis, sin intervención de Felipe)
| Fase | Qué se hace | Herramienta / control |
|---|---|---|
| 1 Investigación | Analizar nicho, piezas anteriores y estadísticas; tendencias de YouTube/IG/TikTok (investigación t### vigente, máx. 5 días); 10 candidatas (problema, pregunta, contradicción, curiosidad, situación) cada una con pregunta atractiva; puntaje 1–5 en curiosidad, atención inmediata, interés general, comentarios/compartidos, historia; elige sola la de mayor total | `data/viral/<fecha>_descubrimiento.json` + `python pipeline/viral.py descubrir <archivo> --banco` (valida 10 candidatas, calcula, elige, agrega al banco con `prioridad: viral`) |
| 2 Guion ~30 s | ENGANCHE (1.ª frase sin saludo ni intro; r017 ganchos ≥ 4, ≥ 16/20), SENCILLO (lenguaje natural, cada frase aporta), PREGUNTA (cierra con pregunta que invita a comentar, textual en la narración) | `guion_check.py` (r016/r017) + `viral.py check` (fase2) |
| 3 Investigación visual | Investigar videos/imágenes/referencias (WebSearch) y USARLAS: ≥ 3 referencias con fuente y qué se toma (sin copiar, regla 7); cada escena con su recurso visual y herramienta (motor2d: Blender + Three.js + Node, o Remotion de respaldo; sin bancos de imágenes ni 3D, orden 20/12) | `meta.viral.fase3` |
| 4 Producción | Pipeline de siempre: voz (ElevenLabs conector/Chatterbox), render, SFX, limpieza, miniatura, GATE | `produce.py`, GATE PASS |
| 5 Control de calidad | 7 preguntas de Felipe (gancho potente; primeros segundos con curiosidad; mantiene la atención; guion fácil; sin partes innecesarias; imágenes acompañan; final genera interacción). Si alguna es "no": corregir y reevaluar (`ciclos`) | `meta.viral.fase5` + `viral.py check` |
| 6 Aprendizaje | `aprendizaje.py` suma las dimensiones `sistema_viral` y `pregunta_tipo` a la comparación técnica × métrica por plataforma (conclusión solo con ≥ 5 por grupo); conclusiones a la memoria; cada semana 1 de 4 Shorts prueba algo poco usado | `meta.viral.hipotesis_aprendizaje` |

## Formato de `meta.viral` (lo controla `viral.py check media/<ID>/meta.json`)
```json
"viral": {
  "fase1": {"descubrimiento": "data/viral/AAAA-MM-DD_descubrimiento.json", "pregunta": "<la elegida, textual>", "tipo": "problema|pregunta|contradiccion|curiosidad|situacion"},
  "fase2": {"enganche": "cómo cumple", "sencillo": "cómo cumple", "pregunta": "cómo cumple", "pregunta_final": "¿…? (textual en la narración)"},
  "fase3": {"investigacion": [{"referencia": "qué se vio", "fuente": "URL", "se_toma": "recurso, no copia"}],
            "uso": [{"escena": 1, "recurso": "qué se muestra", "herramienta": "motor2d|remotion"}]},
  "fase5": {"respuestas": {"gancho_potente": true, "primeros_segundos_curiosidad": true, "mantiene_atencion": true, "guion_facil": true, "sin_partes_innecesarias": true, "imagenes_acompanan": true, "final_genera_interaccion": true},
            "ciclos": 1, "ajustes": "qué se corrigió"},
  "hipotesis_aprendizaje": "técnica nueva que prueba esta pieza"
}
```
`fase1.pregunta` tiene que coincidir con la que eligió el puntaje: no se elige a mano. Una pieza con respuesta "no" o `VIRAL FALLA` no se sube.

## Cómo entra al ciclo de Producción (08:00)
1. Si no hay una pieza viral en el calendario de los próximos 2 días y el último descubrimiento tiene más de 3 días (o la elegida ya se produjo), correr la fase 1 (nuevo `data/viral/<fecha>_descubrimiento.json`).
2. Un Short por día del calendario (el de mayor puntaje del banco con `prioridad: viral` tiene preferencia sobre el resto) se produce con las 6 fases; los demás siguen el flujo de siempre. Los largos no cambian.
3. Antes de subir el pedido: `guion_check.py` → GUION OK, `miniatura_check.py` → MINIATURA OK, `viral.py check` → VIRAL OK.
4. Verificador: los datos de la pregunta elegida se buscan con fuente antes del guion (regla 1); si no se pueden verificar, se pasa a la segunda del ranking.

## Primera corrida (21/12)
`data/viral/2026-12-21_descubrimiento.json`: 10 candidatas. Elegida automáticamente (23/25): **¿Por qué te despertás justo un minuto antes de que suene la alarma?** (banco I087, prioridad viral, SIN verificar). Siguientes: cara en las nubes/tostada (22), canción pegajosa (22), chicos que se levantan temprano en Navidad (22).
Limitación: las tendencias vienen de t009 (20/12); no hubo búsqueda nueva ese día. Fases 2–5 las hace el ciclo de Producción (necesita verificación con fuente, voz, render y GATE en Actions); no se declara producido nada que no esté producido.
