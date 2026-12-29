# Guardián nocturno · 2026-12-29

1. Versiones en lockstep: VERDE. cloud-sync.js v=p26 (8 páginas), nb-shared.js v=p28 (3 páginas); una sola versión por archivo.
2. Frescura de datos: VERDE. credit-co, jobs-feed, macro-co y world generados hoy (04:5x UTC).
3. Sintaxis: VERDE. node --check sin fallos en frontend/js/ y frontend/.
4. Enlaces internos: VERDE. Solo salieron anclas de pestañas internas (about, mix, fav, words, phrases, chunks), no archivos faltantes.
5. Seguridad: ROJO (por regla, probablemente falsa alarma).
   - Claves: solo la clave anon pública de Supabase (esperada); no hay service_role, sk- ni contraseñas.
   - Nombres de clientes: 0 en el árbol, 17 en el historial para uno de los tres términos (búsqueda por subcadena).
     Con límite de palabra completa da 0. Parece una palabra común que contiene esas letras, no un nombre de cliente.
   - Commits que salieron (sin citar texto): 0a4f72a 7dafb13 ef162c6 bfe1d56 52dee8a 06ad11f 6eb542b f8e89da d658256 13cd2ed 6f09977 32aac2e 3aadb13 142153e 9c58d5e dba63f1 eec95e3
   - No lo arreglé: Miguel decide si los mira.
6. Sesiones recientes (48 h): ninguna modificada en ese lapso. (Los 3 archivos de docs/sesiones/ son de oct-nov.)

Cola: no se hizo ninguna tarea (el chequeo 5 salió ROJO). Además, la cola no tiene tareas [ ] pendientes.
Arreglos: ninguno necesario.
Decisión de Miguel: mirar los commits del chequeo 5 y confirmar que es falsa alarma; y llenar la cola nocturna si quiere que el guardián trabaje.
