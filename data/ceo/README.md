# Gerente General → Producción

Orden de Felipe (chat 22/12/2026): el Gerente General investiga todos los días en su control de las 20:41 ART y, si encuentra algo que pueda potenciar el canal, lo manda directo a Producción para que empiece a implementarlo al día siguiente.

## Cómo funciona
1. **Gerente General (20:41):** escribe como máximo 1 orden por día en `data/ceo/ordenes/C###.json` con `estado: "pendiente"`. Si no hay nada con evidencia, no manda nada.
2. **Producción (07:47):** primero cubre los Shorts del día; después toma la orden `pendiente` o `en_curso` de mayor prioridad (una por ciclo), la implementa o avanza, y actualiza `estado` y `avance` (fecha + qué se hizo, solo lo verificado).
3. **Gerente General:** al día siguiente comprueba que se haya tomado; cuando hay muestra suficiente (≥ 5 piezas por grupo) la cierra con `resultado`.

## Estados
`pendiente` → `en_curso` → `implementada` → `funciona` | `revertida`. También `rechazada` (Producción explica por qué en `avance`: choca con una regla, no es viable o falta un dato).

## Límites
- Mandan siempre las "Reglas que nunca se rompen" de CLAUDE.md: costo cero, GATE PASS, nada inventado, nada borrado, nada copiado.
- Una sola mejora en prueba por vez sobre la misma etapa, para saber qué causó el resultado.
- Necesitan la aprobación de Felipe, no van por acá: gastar dinero, borrar contenido, cuentas y permisos, cambiar la identidad o los narradores, y cambiar cuánto se publica o cancelar publicaciones ya programadas.
