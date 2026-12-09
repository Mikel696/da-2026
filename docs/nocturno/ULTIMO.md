# Informe del guardián · 2026-12-09

1. Versiones en lockstep: VERDE. cloud-sync.js?v=p26 (28 páginas), nb-shared.js?v=p28 (4 páginas).
2. Frescura de datos: VERDE. credit-co, jobs-feed, macro-co y world generados hoy 04:43 UTC.
3. Sintaxis: VERDE. node --check a todos los .js de frontend/ y frontend/js/, sin fallos.
4. Enlaces internos: VERDE. Solo 10 «faltantes» que son texto de código (x, mix, fav, words…), no archivos.
5. Seguridad: ROJO.
   - Claves: solo la anon pública de Supabase (por diseño). Sin service_role, ni sk-, ni tokens.
   - Nombres de clientes: 0 en el árbol, 9 en el historial publicado (un solo término de los tres; los otros dos, 0).
   - Commits con coincidencias: d658256 13cd2ed 6f09977 32aac2e 3aadb13 142153e 9c58d5e dba63f1 eec95e3 (el último es el commit raíz).
   - No lo arreglé: decide Miguel. Ojo: el término es corto y puede ser una coincidencia dentro de otra palabra (revisar
     con la lista privada); con búsqueda de palabra completa también da 9.
6. Sesiones recientes (48 h): ninguna.
Cola: en pausa por chequeo ROJO (no se hizo tarea).
Arreglos: ninguno necesario.
Necesita decisión de Miguel: revisar esos 9 commits del historial público y decidir si es falso positivo.
