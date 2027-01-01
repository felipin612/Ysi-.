# Estructura obligatoria del informe diario

Destinatario: felipeandinasilva@colegionorthhills.com.ar · Asunto: `¿Y SI...? | INFORME DIARIO DE LA PRODUCTORA`
Saludo: "Señor:". Tono profesional, frases cortas, cifras reales con su fuente/hora de actualización. Nada inventado: si un dato no está disponible, se escribe "sin datos todavía" y por qué.

HTML: una sola columna (máx. 680 px), encabezado con ¿Y SI...? en ámbar #FFB020 sobre índigo #14112B, cada sección con título, tablas simples con bordes suaves. Un recuadro de "Estado general" al principio: 🟢 normal / 🟡 con avisos / 🔴 requiere atención.

Secciones, en este orden:

**Estado general** (1 línea + semáforo)

**Gerencia** (orden de Felipe 22/12; va justo después del estado general, máximo 8 líneas, lenguaje simple): ¿el proyecto sigue en pie como se pensó? (sí / con desvíos: cuáles y qué se hace); qué decidió el Gerente General y por qué (último `data/ceo/diario/`, que es de la noche anterior, y `data/ceo/ordenes/`); estado de cada orden abierta (pendiente, en curso, implementada, funciona, revertida); si creció o no respecto de hace 7 días: copiar la comparación semanal del último `data/ceo/diario/`, que ya trae las cifras (no escribir 'sin dato comparable' sin mirarlo). Nunca pedirle decisiones a Felipe. Si falta el diario de gerencia de anoche, decirlo como falla.

**A. Resumen general**: qué pasó hoy; videos producidos (renderizados con GATE PASS); videos terminados; publicados; programados; tareas completadas y pendientes (de data/state.json); estado del sistema.

**Videos producidos** (orden de Felipe 26/12, C006 A; va justo después de A. Felipe viaja desde el 27/12 y solo ve los informes): todo lo que quedó `listo` en `jobs/produce/` desde el informe anterior. Por cada pieza: título, estilo (bloques 3D / motor 2D cine / Remotion), duración, cuándo sale y dónde, con qué se hizo la portada, y el enlace directo al MP4 (`archivo` del pedido, release `p-<ID>`). Las retiradas también van, marcadas "retirada, no se publica".
- Lista con enlaces ya comprobados: `python pipeline/videos_informe.py <fecha-hora del informe anterior, ISO>` (hace la descarga parcial y solo da por bueno el 206; con `curl -I` GitHub responde 401 aunque el enlace funcione).
- Texto fijo: "Toque el enlace, espere la descarga y abra el archivo. El adjunto se ve directo desde el correo."
- Adjuntos (C007, 31/12): copias livianas de 720p de TODOS los Shorts del día, hasta 10 MB en total; primero la pieza más nueva. Los largos, solo con enlace.
- CÓMO ADJUNTAR (C006, 29/12; dos noches salió sin el MP4): (a) `python data/ceo/datos/adjunto_informe.py <ID> <ID>` con las piezas a adjuntar, la prioritaria primero; baja los MP4, hace la copia liviana, respeta 10 MB e imprime la lista. (b) Pasar esa lista tal cual en `attachments` de la herramienta de envío de Gmail (el `content` es `sha256:<hash>:<ruta>`; no pegar base64). (c) Después de enviar, leer el mensaje con METADATA_ONLY: el mensaje enviado tiene que listar los .mp4 en `attachments`. (d) Si falla, no mandar un segundo correo: dejar un evento con el error exacto.
- El informe del 27/12 incluye además S057, S058 y S059 (S059: "retirada, no se publica").

**B. YouTube** (a la noche consultar SIEMPRE `YOUTUBE_BATCH_GET_VIDEO_STATS` por Composio; suele responder aunque lo demás esté sin cupo): vistas, nuevos suscriptores (ganados − perdidos), minutos vistos, retención disponible (% visto medio), CTR (Windsor no lo ofrece: decirlo), mejores y peores videos, rendimiento Shorts vs largos (por separado, sin mezclar).
- Vistas de los Shorts de los últimos 3 días y suscriptores: contador público (`pub.json`, línea CANAL), con la hora de consulta (C003). El dato privado que llega hasta hace 1 o 2 días es el atraso normal de YouTube: no se informa como falla.
- **DATOS SIN WINDSOR (desde 29/12).** Windsor pausó las lecturas (su plan gratis pasó a 1 cuenta y hay 4 conectadas); las acciones (`upload_video`, miniaturas) siguen. No desconectar cuentas ni pagar. Pasos: (1) Composio: abrir sesión con COMPOSIO_SEARCH_TOOLS, pegar `pipeline/composio_youtube.py` en COMPOSIO_REMOTE_WORKBENCH y correr `datos("AAAA-MM-01", "<hoy>")`, guardando la respuesta en un archivo. (2) Buffer: `list_posts` de Instagram y TikTok con `status: ["sent"]`, `includeMetrics: true`, `first: 100`, orden dueAt desc, guardado en un archivo. (3) `python pipeline/filas_sin_windsor.py --composio <1> --buffer <2> <carpeta fuera del repo>` y después `snapshot.py` y `aprendizaje.py` como siempre. CUPO: el de YouTube en Composio es compartido y se agota (29/12 a las 08:20, después de 3 subidas); se renueva a las 05:00 ART. Por eso el paso (1) lo hace Producción a la mañana, ANTES de subir videos, y deja `data/stats/filas/<fecha>_yt.json` y `_pub.json`. A la noche: si (1) da `quotaExceeded`, correr (3) sin `--composio`, pasar a `snapshot.py` el `_yt.json` de la mañana y decir la hora. NOCHE Y CUPO AGOTADO (C003/C007, 31/12): `YOUTUBE_BATCH_GET_VIDEO_STATS` (`part: id,snippet,statistics,contentDetails`, hasta 50 `id`, tomados del último `data/stats/filas/*_pub.json` más los de `data/posts/*__youtube.json`) y `YOUTUBE_QUERY_ANALYTICS` (dimensions `video`, metrics `views,engagedViews,averageViewPercentage,subscribersGained,shares`) con COMPOSIO_MULTI_EXECUTE_TOOL siguen respondiendo: guardar cada respuesta en archivo y correr `python pipeline/filas_sin_windsor.py <carpeta> --batch <resp1> <resp2> --buffer <buffer>`. Con dimensions `day` y metrics `views,subscribersGained,subscribersLost` sale el crecimiento por día y por semana (los últimos 2 días todavía no figuran). Para saber si un video ya salió sin gastar cupo: Buffer `list_posts` del canal de YouTube también muestra los publicados por fuera (`via: network`). Probado el 29/12: SNAPSHOT OK, 121 publicaciones de 55 Shorts. Buffer no da "visto completo" (TikTok) ni "salto a los 3 s" (Instagram): escribir "sin dato", no estimar.

**C. TikTok**: vistas, seguidores nuevos, interacciones, mejores y peores publicaciones.

**D. Instagram**: alcance, vistas, seguidores, interacciones, Reels destacados.

**E. Análisis de contenido** (leer dos veces qué grupo es cada número antes de escribirlo; el 31/12 salió al revés lo del loop en TikTok): mejores nichos, ganchos, títulos, duraciones, formatos; temas para repetir y para abandonar. Con poca muestra, decir "muestra insuficiente (n=…)" en vez de concluir.

**F. Errores**: tabla con qué ocurrió · causa probable · consecuencias · solución aplicada · estado actual (de data/events y data/qc). Antes de informar una falla, revisar `data/ceo/` y `meta.largo_relacionado`: puede ser una decisión (C003, 23/12). Ejemplos: S040 y S041 están en borrador a propósito (temas repetidos) y no se reprograman; delfines (S012 → L003) y tiburón (S019 → L005) sí tienen su largo y no se tocan.

**G. Recomendaciones**: específicas y basadas en los datos de hoy (nada genérico).

**H. Plan para mañana**: cinco prioridades; videos a producir; videos a publicar (con horario); mejoras; problemas pendientes; oportunidades detectadas.

Pie: enlace al panel https://raw.githack.com/felipin612/Ysi-./main/docs/index.html y al repo.
