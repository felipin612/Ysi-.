# Estructura obligatoria del informe diario

Destinatario: felipeandinasilva@colegionorthhills.com.ar · Asunto: `¿Y SI...? | INFORME DIARIO DE LA PRODUCTORA`
Saludo: "Señor:". Tono profesional, frases cortas, cifras reales con su fuente/hora de actualización. Nada inventado: si un dato no está disponible, se escribe "sin datos todavía" y por qué.

HTML: una sola columna (máx. 680 px), encabezado con ¿Y SI...? en ámbar #FFB020 sobre índigo #14112B, cada sección con título, tablas simples con bordes suaves. Un recuadro de "Estado general" al principio: 🟢 normal / 🟡 con avisos / 🔴 requiere atención.

Secciones, en este orden:

**Estado general** (1 línea + semáforo)

**Gerencia** (orden de Felipe 22/12; va justo después del estado general, máximo 8 líneas, lenguaje simple): ¿el proyecto sigue en pie como se pensó? (sí / con desvíos: cuáles y qué se hace); qué decidió el Gerente General y por qué (último `data/ceo/diario/`, que es de la noche anterior, y `data/ceo/ordenes/`); estado de cada orden abierta (pendiente, en curso, implementada, funciona, revertida); si creció o no respecto de hace 7 días. Nunca pedirle decisiones a Felipe. Si falta el diario de gerencia de anoche, decirlo como falla.

**A. Resumen general**: qué pasó hoy; videos producidos (renderizados con GATE PASS); videos terminados; publicados; programados; tareas completadas y pendientes (de data/state.json); estado del sistema.

**Videos producidos** (orden de Felipe 26/12, C006 A; va justo después de A. Felipe viaja desde el 27/12 y solo ve los informes): todo lo que quedó `listo` en `jobs/produce/` desde el informe anterior. Por cada pieza: título, estilo (bloques 3D / motor 2D cine / Remotion), duración, cuándo sale y dónde, con qué se hizo la portada, y el enlace directo al MP4 (`archivo` del pedido, release `p-<ID>`). Las retiradas también van, marcadas "retirada, no se publica".
- Lista con enlaces ya comprobados: `python pipeline/videos_informe.py <fecha-hora del informe anterior, ISO>` (hace la descarga parcial y solo da por bueno el 206; con `curl -I` GitHub responde 401 aunque el enlace funcione).
- Texto fijo: "Toque el enlace, espere la descarga y abra el archivo. El adjunto se ve directo desde el correo."
- Adjuntos: los Shorts más nuevos hasta 17 MB en total (al enviarlos crecen un tercio; el tope del correo es 25 MB). Entra 1, a veces 2; primero el estilo nuevo. Los largos, solo con enlace.
- Si la pieza más nueva no entra (S062 pesa 28 MB), adjuntar una copia liviana hecha en la sesión: `ffmpeg -i <ID>.mp4 -vf scale=720:-2 -crf 27 -c:a aac -b:a 128k <ID>_liviano.mp4` (S062 quedó en 7 MB) y decir que la calidad completa está en el enlace.
- El informe del 27/12 incluye además S057, S058 y S059 (S059: "retirada, no se publica").

**B. YouTube**: vistas, nuevos suscriptores (ganados − perdidos), minutos vistos, retención disponible (% visto medio), CTR (Windsor no lo ofrece: decirlo), mejores y peores videos, rendimiento Shorts vs largos (por separado, sin mezclar).

**C. TikTok**: vistas, seguidores nuevos, interacciones, mejores y peores publicaciones.

**D. Instagram**: alcance, vistas, seguidores, interacciones, Reels destacados.

**E. Análisis de contenido**: mejores nichos, ganchos, títulos, duraciones, formatos; temas para repetir y para abandonar. Con poca muestra, decir "muestra insuficiente (n=…)" en vez de concluir.

**F. Errores**: tabla con qué ocurrió · causa probable · consecuencias · solución aplicada · estado actual (de data/events y data/qc). Antes de informar una falla, revisar `data/ceo/` y `meta.largo_relacionado`: puede ser una decisión (C003, 23/12). Ejemplos: S040 y S041 están en borrador a propósito (temas repetidos) y no se reprograman; delfines (S012 → L003) y tiburón (S019 → L005) sí tienen su largo y no se tocan.

**G. Recomendaciones**: específicas y basadas en los datos de hoy (nada genérico).

**H. Plan para mañana**: cinco prioridades; videos a producir; videos a publicar (con horario); mejoras; problemas pendientes; oportunidades detectadas.

Pie: enlace al panel https://raw.githack.com/felipin612/Ysi-./main/docs/index.html y al repo.
