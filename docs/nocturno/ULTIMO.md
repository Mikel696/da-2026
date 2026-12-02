# Informe nocturno · 2026-12-02

1. 🟢 Versiones: una sola por archivo (cloud-sync p26 ×28, nb-shared p28 ×4).
2. 🟢 Frescura: credit-co y jobs-feed generados el 2026-12-01 (menos de 2 días).
3. 🟢 Sintaxis: `node --check` sin fallos en frontend/js/ y frontend/.
4. 🟢 Enlaces internos: ninguno roto (solo plantillas de JS y `about:blank`, falsos positivos).
5. 🔴 Seguridad: sin service_role, tokens ni sk- reales. Nombres de clientes: 0 en el árbol, 7 en el historial publicado
   (solo uno de los tres términos; puede ser coincidencia dentro de otra palabra). Commits: 6f09977 32aac2e 3aadb13 142153e
   9c58d5e dba63f1 eec95e3 (incluye el commit raíz). No lo arreglé: Miguel decide.
6. Sesiones recientes (48 h): ninguna modificada; el archivo más nuevo en docs/sesiones/ es del 10-nov (convoy, diseño).

Cola: no se hizo ninguna tarea porque el chequeo 5 salió ROJO. Hay 1 tarea en [r] (3-ENG · 5) esperando revisión.

Arreglado: nada.
Necesita decisión de Miguel: revisar los 7 commits del punto 5 y decidir si es un falso positivo o requiere limpiar el historial.
