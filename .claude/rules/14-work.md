---
paths:
  - "frontend/work.html"
  - "frontend/js/work.js"
  - "frontend/css/work.css"
  - "frontend/js/work-*.js"
  - "frontend/data/rutas.json"
  - "scripts/verificar-rutas.mjs"
---

<!-- Se carga solo cuando Claude lee, escribe o edita un archivo de `paths`. Extraído de CLAUDE.md el 12-nov-2026; el contenido no cambió. -->

## 💼 PROTOCOLO 14-WORK · TRABAJO (cascarón público desde 2026-10-28)

Módulo del trabajo de Miguel (Reconciliations Analyst en Simetrik). Se rehace como **Coach de trabajo**:
implementación de proyectos y optimización de procesos con IA. El plan está **fuera del repo**
(`E:\CLAUDE\PROYECTOS\PLAN-14-WORK.md`, privado), igual que la lista de nombres a vigilar.


### Lo que queda en el sitio
| Archivo | Qué hace |
|---|---|
| `frontend/work.html` | Cascarón (26-nov): **inicio y rutas** (`#workJuego`), y tres secciones plegadas de una línea: Cuadernos (`#workNbFold`; el aviso de cambios sin subir va en su línea), Mapa del rol y Tus registros privados. Sin párrafo de portada |
| `frontend/js/work.js` | Solo `WorkNB` (editor de cuadernos sobre `nb-shared.js`) + `WorkShell` (cuenta registros, solo lee) |
| `frontend/js/work-rol.js` | `WorkRol` (24-nov): pinta el mapa del rol. **Solo lee** `data/rol-objetivo.json` y `data/jobs-feed.json`; no escribe en localStorage; sin red usa Cache Storage `work-datos` y lo dice |
| `frontend/data/rol-objetivo.json` | Muestra fechada (24-nov-2026): 39 vacantes de LinkedIn (Colombia, último mes), 25 habilidades contadas en sus descripciones, estado «en tu perfil» según `YA_TIENE` de `scripts/fetch-jobs.mjs`. Solo datos públicos de vacantes. Se regenera con una muestra nueva (no la toca la foto diaria) |
| `frontend/js/work-rutas.js` | `WorkRutas` (24-nov): rutas de estudio. Lee `data/rutas.json`; escribe **solo** `work_rutas` y, al pulsar «Empezar», el cuaderno de la ruta vía `WorkNB.ensureNotebook` (id `work_nb_ruta_<ruta>`, páginas con id numérico fijo 8e15 + FNV-1a del paso) |
| `frontend/data/rutas.json` | 25 rutas (una por habilidad del mapa), 108 pasos (estaciones), 51 videos. Formato didáctico obligatorio: ruta con `disciplina`, `frase`, 3 `usos`, `portafolio`; estación con `logro`, `idea`, `mira`, `hazlo`, `comprueba`, `errores` (+ `hoja`, `codigo`). El verificador **ejecuta** cada programa Python/SQL contra su `comprueba.salida` (o `patron`). «mira» solo dice lo que muestran el título o los capítulos publicados del video: nadie los vio completos. Cada ruta trae `certificacion` (25-nov): `referencia` (del dueño de la herramienta o del estándar, no «la más pedida») o `referenciaNota`; `gratis` solo con `evidencia` = frase de la página oficial que el verificador abre y busca (o `comprobadoEnNavegador` con fecha si la página es de JavaScript); si no hay, `camino`. Un precio con cifra exige su frase. Raíz: `certificacionesNota` (40 de 955 vacantes del radar mencionan certificaciones). Comprobar con `node scripts/verificar-rutas.mjs` antes de publicar: cada habilidad del mapa con ruta, ids, enlaces con 200, cada video con oEmbed de YouTube (título y canal exactos), al menos un video por ruta, «gratis» solo donde la fuente lo dice. Los videos se eligieron por canal, vistas y español; nadie los vio completos. **Rutas por puntos (las que traen `medido`, 25-nov):** el verificador vuelve a medir cada video en YouTube (fecha igual, vistas y me gusta no por debajo de lo publicado, duración, cada capítulo citado en la descripción), exige `clasico` a lo de más de 24 meses y `razon` a lo descartado, y busca las frases del examen, de las credenciales y de cada curso gratis en su página |
| `frontend/js/work-ruta-puntos.js` | `WorkRutaPuntos` (26-nov): **solo pinta** la ruta como lista de pasos, en el mismo lugar del inicio, con «← Todas las habilidades» (`data-volver`). Solo un paso abierto (el que toca o el que tocas): Mira, Practica, Hazlo y «Ya lo aprendí: pasar al paso N» (WorkRol abre el siguiente). **Nada se quita: va plegado** (pedido de Miguel: «hazlo desplegable… no puedes quitar funciones»): meta y examen, plan (orden, portafolio, nota de perfil), lo que aprendes, qué muestra el video y por qué (vistas y me gusta con la fecha de `medido`), qué hacer en el curso, otras opciones y descartados con su porqué, ejercicio completo, con qué se combina con su porqué, cómo se eligieron los recursos, «Escuchar la idea». Cada `details` lleva `data-k` única (`<ruta>:meta`, `<paso>:video`…): WorkJuego recuerda cuáles estaban abiertos al repintar. Sin XP, misiones ni desafíos |
| `frontend/js/work-juego.js` | `WorkJuego` (26-nov, reemplaza el centro de mando): pinta en `#workJuego` el **inicio** o la ruta abierta (`WorkRol.rutaHtml()`), nunca las dos. Inicio: avance en una línea con la fecha de la muestra, «Comienza aquí» (ruta tocada por última vez sin terminar, o la más pedida fuera del perfil), «Por aprender» (de más a menos vacantes) y «Ya en tu perfil»; plegado «Tu avance en detalle»: mayor salto, 6 disciplinas, actividad de 28 días, cómo se calcula el %. Sin XP, rango, pase ni logros (Miguel: «Sí, quítalos»). **Solo lee**; `data-ir` → `WorkRol.abrir(id, paso)`, `data-volver` → `WorkRol.cerrar()` |
| `frontend/js/work-vacantes.js` + `frontend/js/vdb.js` + `frontend/css/vacantes.css` | **Vacantes del rol** (9-dic-2026, 5-JOB unido aquí por decisión de Miguel; `work.html#vacantes` abre la sección). (1) **Las mejores para tu rol** (pedido de Miguel: «solo vacantes de este tipo de trabajos, las mejores», medidas contra un conjunto de habilidades, no una lista por habilidad): une `jobs-feed.json → rol` (radar, 6 veces al día; ya filtrado a remoto desde Colombia) y las vacantes **remotas** de `rol-objetivo.json` (muestra de LinkedIn; se esconde si pasa de 30 días). Las de las últimas 24 h (contadas desde ahora, no desde la corrida) llevan «nueva». **Ventana de 30 días, decisión de Miguel (9-dic):** se le mostró que solo 24 h dejaba la lista casi vacía (2 ese día) y dijo «Déjala así»; no achicarla. Cada una se mide contra el **perfil proyectado**: ya la tienes (perfil del mapa o ruta al 100 %), la estás aprendiendo (ruta empezada o «progreso»), te falta. Encaje = (tienes + ½ aprendiendo) ÷ máx(pide, 4); a igual encaje, no senior y más nueva primero. Las 10 mejores y el resto plegado. (2) El tablero (`da_vacancies` vía `VDB`, copiado tal cual de `jobs.js`; también tabla `vacancies` de Supabase): aquí solo se guarda y se cambia el estado, nunca se borra; lo de hace más de 90 días va plegado. (3) Las 5 búsquedas de LinkedIn del rol. El radar completo (`jobs-radar.js`, perfil anterior) se retiró el 9-dic |
| `frontend/css/work.css` | Estilos · acento cyan `#06b6d4` · bloques `.rol-*` (mapa), `.ruta-*` y `.rv-*` (práctica de las rutas), `.wk-*` (inicio, ruta por pasos y secciones plegadas, 26-nov). Colores de estado de datos validados con el validador de dataviz para fondo oscuro: perfil `#0aa2c0`, no figura `#bd860b`, en progreso `#8f6cf2` |

### Rutas por puntos · cómo se rehace una habilidad (25-nov, muestra Python)
- **Hacia atrás desde la certificación:** si hay examen de referencia, los puntos siguen su temario oficial (Python:
  PCEP-30-03, temario revisado el 2-nov-2026) y después va lo que pide el rol. **Los ids de los puntos no cambian** (el
  avance de Miguel vive en `work_rutas` por id); `ensureNotebook` nunca reescribe un cuaderno que ya existe.
- **Recursos medidos en su página, con fecha de corte (`medido`):** de cada video `publicado`, `vistas`, `megusta`,
  `minutos` y `capitulos` [{inicio, fin, nombre}] copiados de la descripción; de cada curso `datos` con lo que muestra
  su página o «la página no las muestra». Un video principal o alternativo de más de 24 meses solo se queda con
  `clasico` (la razón). Lo viejo va a `descartados` con `razon`. **Sin superlativos que no se midieron** («el más
  visto» solo «de los que medimos», con la ventana): la contraparte del 25-nov cazó dos falsos.
- **Herramientas** (fuera del repo, carpeta de notas de la sesión del 25-nov): `buscar-yt.mjs` (búsqueda pública,
  `SP=EgIIBQ%3D%3D` = este año), `yt-medir.mjs` (yt-desc ampliado: fecha, vistas, me gusta, duración, capítulos; si
  oEmbed da 401 lee título y canal de la página), `python-v2.cjs` (arma la ruta), `simular-puntos.cjs` (265
  comprobaciones, 26-nov: inicio, ruta por pasos y que no falte nada de lo de antes). La simulación vieja
  `simular-mando.cjs` quedó desactualizada desde `cea8d84`.
- **Lo que se comprueba a mano en su Chrome** (página que se arma en el navegador: Kaggle, NetAcad) lleva
  `comprobadoEnNavegador` con fecha; el verificador no lo vuelve a abrir.
- **El examen (`certificacion.examen`)**: `codigo`, `url` + `evidencia` (frases que el verificador busca), `otras`
  [{url, evidencia}] para datos de otra página (p. ej. el tiempo en la página del certificado), `datos` (casillas),
  `nota`, y `temarioUrl` + `temarioRevisado` si el temario es un PDF (Microsoft MOS). `temas` solo si calzan uno a uno
  con los puntos: peso exacto (`peso`) o el rango que publica Microsoft (`pesoRango: [25, 30]`); si el temario es de otra
  herramienta (AI-900 de Azure, AB-620 de Copilot Studio, PL-200), **no se fuerza el mapeo**: va en la `nota`.
- **Excel (25-nov):** la meta pasó de MO-210 a **MO-211 Excel Expert** porque su temario oficial (PDF) incluye tablas
  dinámicas, BUSCARX y macros, que es lo que enseña la ruta.
- **Clásicos:** un video de más de 24 meses va de principal o alternativa solo si en español no hay uno reciente con
  vistas (p. ej. funciones de ventana en SQL, el tutorial de datos.gov.co del Ministerio TIC); `clasico` dice por qué.
- **Bloque «Oficial y gratis»:** la vista muestra `certificacion.gratis` (10 rutas) con el punto donde se gana
  (`gratis.punto`).
- **Estado al 26-nov: las 25 rutas son «por puntos»** (todas traen `medido`). Desde el 26-nov hay **una sola vista**
  (`WorkRutaPuntos`): se borraron `work-ruta-vista.js` y la lista vieja de `work-rol.js` con sus estilos, y el verificador
  exige `medido` en toda ruta. Una ruta nueva se arma completa, con sus medidas, o no entra. En los textos se dice «punto», no «estación» (`estacion-a-punto.cjs`).
- **Lo que aprendimos midiendo:** (1) los creadores cambian capítulos después de publicar: el verificador lo caza y
  se vuelve a medir con `yt-medir.mjs`; (2) algunos canales ocultan los me gusta (Prosci, uno de Kotter): no se citan,
  porque el verificador exige el dato; (3) YouTube frena si se le piden muchas páginas seguidas: el verificador va de a
  2, con pausa, reintentos y una segunda vuelta, y una corrida completa tarda unos 15 minutos; (4) no correr búsquedas
  de candidatos al mismo tiempo que el verificador.

### `work_rutas` · avance de las rutas (P0)
- Array de registros `{id, tipo:'ruta'|'paso'|'tarea', ruta, hecho?, empezada?, nb?, updated}`; ids `'<ruta>'`, `'<ruta>:<paso>'` y
  `'<ruta>:<paso>:<i>'` (tarea de «Hazlo», 25-nov: no cuenta para el % ni para el XP).
- En `SYNC_REGISTRY` y en `ARRAY_MERGE_KEYS` (`{id, ts:'updated'}`): dos equipos no se pisan; desmarcar = `hecho:false`
  con hora nueva (no borrar). Pruebas: `node scripts/prueba-sync-carrera.mjs` (escenarios «rutas ·»).
- El 24-nov la verificación en producción se deshizo y dejó lápidas de `python` y `python:python-1`: no estorban
  (escenario «empezar, borrar y volver a empezar»).

### Mapa del rol · cómo se rehace la muestra
- Se lee a mano en LinkedIn con la sesión de Miguel (el radar no puede leer LinkedIn): las búsquedas de la sección Vacantes
  de 14-WORK. Entra una vacante si el **título** es de implementación, automatización de procesos o IA en
  operaciones; fuera ingeniería de software, desarrollo, QA, ciencia de datos, diseño, ventas, marketing.
- Contar por descripción con reglas estrictas y **revisar el contexto de cada palabra ambigua antes de publicar**: el
  24-nov «requerimientos» suelto (en Colombia también es «solicitudes»), «casos de uso», «tareas manuales» y «capa
  transversal» inflaban 3 habilidades (la brecha n.º 1 pasó de 17 a 11 de 39).
- El mapa (`work-rol.js`) no escribe en el tablero: cuenta y enlaza a `#vacantes`. Las vacantes viven en la sección Vacantes (`work-vacantes.js`), la única que escribe `da_vacancies`.
- **La lista `rol` del radar** (`scripts/fetch-jobs.mjs`, 9-dic): el cargo decide (`familiasRol`; `esDelRol` de `work-rol.js` solo cuenta feeds viejos sin `rol`), más «automation engineer» y RPA; fuera la automatización de otro oficio (marketing, redes, pruebas, nube, soporte, servicio al cliente, entrenar IA, sourcing) y lo industrial. **Solo remoto que se pueda hacer desde Colombia** (`desdeColombia`, pedido de Miguel del 9-dic: «virtuales, aplicables desde casa»): remoto en Colombia, remoto para LatAm o cualquier país, o remoto sin países (con aviso «confírmalo»); fuera lo presencial, lo híbrido y lo remoto atado a otro país. Las 25 habilidades se buscan con reglas estrictas en el texto (`COMPETENCIAS`, nombres exactos de `rol-objetivo.json`); el inglés cuenta también si la oferta está escrita en inglés.
- **Fuentes del rol (9-dic):** Himalayas (`/jobs/api/search?q=…&country=CO&sort=recent`, 9 búsquedas × 2 páginas: solo las que aceptan Colombia), Get on Board (`/api/v0/search/jobs`, 10 búsquedas; `fully_remote` = cualquier país, `remote_local` = solo residentes de un país → aviso), las páginas de empleo de 19 empresas (`jobs-companies.json`; el 9-dic se sumaron Cloudbeds, ElevenLabs, Owner y AspenView, que ese día publicaban el rol en LinkedIn remoto desde Colombia y tienen tablero público) y 4 bolsas remotas. Medido el 9-dic: **33 del rol remotas desde Colombia** (Himalayas 28, Get on Board 2, ElevenLabs, Owner y Cloudbeds 1 cada una), 2 de las últimas 24 h; antes eran 4 y ninguna desde Colombia. Una fuente caída no vacía la lista: sus vacantes de la corrida anterior siguen con `deCorrida` (probado tumbando Himalayas: 33 → 33, 28 heredadas, `partial`).
- **LinkedIn no se lee con programa** (sus condiciones lo prohíben y frena: 429 a la cuarta búsqueda seguida desde el navegador de Miguel). Va como 8 botones (remoto `f_WT=2`, Colombia, últimas 24 h `f_TPR=r86400`) y la alerta de empleo que Miguel activa en LinkedIn. Leerlo a mano gasta cupo: Miguel lo cuestionó el 9-dic; se hace solo para rehacer la muestra del mapa.

### Storage keys · siguen en SYNC_REGISTRY, no se pierden
`work_nb_meta, work_nb_data` (editables aquí) · `work_cases, work_errors, work_learnings, work_kb, work_impl,
work_eco_workflow, work_eco_course, work_eco_dict, work_kb_atts, work_moif_meetings, work_dota_progress`
(privados, sin pantalla hasta la Fase B). **No borrarlas ni sacarlas del registro:** qué hacer con esos datos
es una decisión aparte de Miguel (borrar es irreversible).

### Reglas vigentes
1. **No fabricar contenido del trabajo.** Sin evidencia de Miguel → campo vacío y se pide.
2. **No rompas el contrato de Cuadernos.** `work.js` consume `nb-shared.js`; cambios en `nb-shared.js`
   impactan también 10-SYS y 13-NOT.
3. **Autosave NB pattern:** `_commitNow + autoSave debounce + flush en blur/hide/unload`. Si tocás en
   `work.js`, replicá en `notes-nb.js` y `systems_logic.js`.
4. **El Coach (Fase B) arrancó con el mapa de vacantes reales** (B1 del plan privado, hecho el 24-nov-2026: Mapa del rol). Casos ficticios
   marcados como ficticios. El AI Dojo (17-IA) se retiró el 9-dic: sus ejercicios viven en los pasos de las rutas (campo `ejercicios`: titulo, para, minutos, pasos, listo; se pintan plegados como «Ejercicios con Claude»). `sinRecurso` es la excepción escrita para un paso sin recurso, enlace ni ejercicios.
