# Gerente General → Producción

Orden de Felipe (chat 22/12/2026): el Gerente General investiga todos los días en su control de las 20:41 ART y, si encuentra algo que pueda potenciar el canal, lo manda directo a Producción para que empiece a implementarlo al día siguiente.

## Cómo funciona
1. **Gerente General (20:41):** escribe como máximo 1 orden por día en `data/ceo/ordenes/C###.json` con `estado: "pendiente"`. Si no hay nada con evidencia, no manda nada.
2. **Producción (07:47):** primero cubre los Shorts del día; después toma la orden `pendiente` o `en_curso` de mayor prioridad (una por ciclo), la implementa o avanza, y actualiza `estado` y `avance` (fecha + qué se hizo, solo lo verificado).
3. **Gerente General:** al día siguiente comprueba que se haya tomado; cuando hay muestra suficiente (≥ 5 piezas por grupo) la cierra con `resultado`.

## Estados
`pendiente` → `en_curso` → `implementada` → `funciona` | `revertida`. `cancelada`: el Gerente General la cerró sin medirla (la reemplaza otra orden); el motivo queda en `resultado`. También `rechazada` (Producción explica por qué en `avance`: choca con una regla, no es viable o falta un dato).

## Límites
- Mandan siempre las "Reglas que nunca se rompen" de CLAUDE.md: costo cero, GATE PASS, nada inventado, nada borrado, nada copiado.
- Una sola mejora en prueba por vez sobre la misma etapa, para saber qué causó el resultado.
- Felipe delegó todas las decisiones en el Gerente General (chat 22/12): no se le pide que elija nada. El Gerente General decide también cuánto se publica, los formatos, el calendario y mover publicaciones programadas.
- Lo que no se hace, y por eso tampoco se le pregunta: gastar dinero, borrar contenido publicado o historial, tocar cuentas, claves o permisos. Si algo solo puede hacerlo él (un inicio de sesión, por ejemplo), va por correo como alerta.
- Se cuida la idea original: preguntas curiosas en español, Shorts como motor, largos, identidad y voces elegidas por Felipe.
- Una orden con `"urgente": true` se hace al empezar el ciclo, antes de producir.
