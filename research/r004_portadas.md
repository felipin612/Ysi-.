# r004 · Portadas en todos los videos (orden de Felipe, correo 03/12/2026 20:43)

Pedido: "empezá a poner portadas a los videos, no quedan bien en el FYP de los canales; crealas y establecelas como portada".

## Diagnóstico (revisado 04/12 00:45 UTC, primer cuadro de cada MP4 de la rama `publicar`)
| Pieza | Primer cuadro | Estado |
|---|---|---|
| S001, S002, S003, S004, S005 | casi vacío (fondo liso, texto todavía entrando) | estilo viejo (antes del 03/12) |
| L001, L002 | fondo liso sin nada | estilo viejo |
| S006, S007 | gancho completo (texto + personaje) | estilo nuevo, ya sirve de portada |

Con `thumbnailOffset: 0`, TikTok e Instagram mostraban ese cuadro vacío como portada. YouTube no usa `thumbnailOffset`: elige solo un cuadro del video.

## Qué se cambió
1. **Portada propia en cada video nuevo** (`pipeline/produce.py`, funciones `portada` y `anteponer_portada`): se dibuja una portada en el formato del video (1080x1920 para cortos, 1920x1080 para largos) con el diseño de `meta.miniatura` (o del gancho si falta) y se graba como los primeros 2 cuadros del MP4 (0,07 s, con silencio del mismo largo). Va ANTES del control de calidad, así el GATE PASS se hace sobre el archivo final. TikTok e Instagram la usan como portada con `thumbnailOffset: 0`. El release `p-<ID>` incluye además `<ID>_portada.jpg`.
2. **Posts ya programados de S003 y S005** (Instagram y TikTok, 04/12): se movió `thumbnailOffset` al cuadro donde el texto del gancho ya está completo (S005: 1500 ms; S003: 2000 ms). No se tocó el video (no hay GATE PASS para un archivo nuevo de piezas viejas: sus audios ya no existen y la regla R08 no se puede volver a comprobar).
3. **YouTube (largos)**: `pipeline/yt_miniaturas.py` + workflow `miniaturas_youtube.yml` (cada 2 horas, gratis) sube `<ID>_mini.jpg` con la API oficial `thumbnails.set` a cada largo publicado que tenga `video_id`. Queda listo pero **no puede funcionar sin un permiso del dueño del canal** (ver abajo).

## Límite real y por qué hace falta a Felipe (una sola vez)
- Buffer no admite miniatura en YouTube y Windsor no tiene acción de miniaturas (revisado `list_actions youtube` el 04/12: solo detalles, comentarios, listas y subida).
- La API de YouTube solo acepta miniaturas con un permiso OAuth que concede el dueño del canal iniciando sesión en Google. Nadie más puede darlo.
- YouTube además exige que el canal esté verificado (teléfono) para usar miniaturas personalizadas.
- Shorts de YouTube: la API no cambia la portada que se ve en el feed de Shorts (YouTube la elige del video). No hay vía automática.

### Pasos (unos 10 minutos, una vez)
1. youtube.com/verify con la cuenta del canal ¿Y SI...? (código por SMS).
2. console.cloud.google.com → proyecto nuevo "ysi" → "APIs y servicios" → habilitar **YouTube Data API v3**.
3. "Pantalla de consentimiento de OAuth": tipo Externo, nombre "ysi", su correo; **publicar la app ("En producción")** para que el permiso no venza a los 7 días (no hace falta verificación de Google para uso propio).
4. "Credenciales" → Crear ID de cliente OAuth → tipo "Aplicación web" → URI de redirección `https://developers.google.com/oauthplayground`. Copiar ID y secreto.
5. developers.google.com/oauthplayground → engranaje → "Use your own OAuth credentials" (pegar ID y secreto) → en la lista elegir `https://www.googleapis.com/auth/youtube.upload` → Authorize (con la cuenta del canal) → "Exchange authorization code for tokens" → copiar el **refresh token**.
6. GitHub → repo Ysi-. → Settings → Secrets and variables → Actions → crear `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`.
Los secretos quedan en GitHub cifrados, nunca en el repo (regla 5).

## Qué no cambia
Estilo, gancho de 5 s, ritmo y calendario siguen igual. No hay gasto.
