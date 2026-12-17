# Informe del guardián · 2026-12-17

1. Versiones en lockstep: VERDE. cloud-sync.js?v=p26 (8 páginas), nb-shared.js?v=p28 (3 páginas). Una sola versión por archivo.
2. Frescura de datos: VERDE. credit-co, jobs-feed, macro-co y world generados hoy 17-dic (03:29-03:31 UTC). El resto son datos fijos con fecha propia (plan-cerebro 9-dic, jobs-companies y rol-objetivo 24-nov, english-survival 17-ago); no los genera la Action.
3. Sintaxis: VERDE. node --check a todos los .js de frontend/ y frontend/js/, 0 fallos.
4. Enlaces internos: VERDE. Sin archivos inexistentes. Solo salen `about:blank` (index.html, es un iframe vacío a propósito) y 5 coincidencias en english-engine.html (mix, fav, words, phrases, chunks) que son atributos de plantilla, no archivos.
5. Seguridad: VERDE. Sin claves service_role, tokens ni contraseñas en el árbol. Nombres de clientes: 0 en el árbol, 0 en el historial publicado (una coincidencia de subcadena dentro de una palabra de API de YouTube, descartada por no ser palabra completa).
6. Sesiones: sin archivos modificados en 48 h (los 3 de docs/sesiones/ son de oct-nov: diario de Juegos, diseño de Luciérnaga y diseño de Corredor/convoy; los de juegos los lleva la sesión de día).

Cola: sin tarea. No hay ninguna marcada [ ] en docs/noche/COLA.md (la 19-JUE salió del carril nocturno el 9-nov; todas están [x]). No se tocó ninguna rama.

Arreglos: ninguno hizo falta.
Decisiones de Miguel: ninguna. Conviene que el Integrador rellene la cola si quiere que el guardián produzca algo.
