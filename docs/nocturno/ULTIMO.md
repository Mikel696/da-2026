# Informe del guardián · 2026-12-04

1. Versiones en lockstep: VERDE. cloud-sync.js?v=p26 (28 páginas), nb-shared.js?v=p28 (4 páginas). Una sola versión por archivo.
2. Frescura de datos: VERDE. credit-co, jobs-feed, macro-co y world generados hoy 04-dic (03:37–03:41 UTC). Los otros tres JSON llevan fecha de 24 y 26-nov, pero son planes o listas manuales, no de la Action.
3. Sintaxis: VERDE. `node --check` sin fallos en frontend/js/ y frontend/.
4. Enlaces internos: VERDE. Los 18 «rotos» que dio el escaneo son plantillas de JS (`'+g.link+'`, `mix`, `about:blank`), no archivos.
5. Seguridad: VERDE. Sin service_role ni sk-. La llave que aparece en el código es la `anon` (rol anon, pública por diseño). Nombres de clientes: 0 en el árbol, 0 en el historial. Un término dio 7 commits por coincidencia de texto dentro de «ytapi» (YouTube API); con palabra completa son 0.
6. Sesiones (48 h): docs/sesiones/2026-11-10-convoy-diseno.md se tocó el 30-nov (diseño del convoy del juego Corredor). Los otros dos de la lista son de octubre y noviembre sin cambios recientes.

Cola: sin tarea. No hay ninguna `[ ]` ni `[r]` en docs/noche/COLA.md (la sección de juegos salió del carril nocturno el 9-nov). Rama: ninguna. Commit: ninguno.

Arreglos: ninguno hizo falta.

Decisiones para Miguel: la cola nocturna está vacía. Si quieres que el guardián trabaje de noche, el Integrador debe rellenarla.
