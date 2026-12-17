# PROMPT 10-SYS · SEMANA EN VIVO (parte semanal)

> Pégame esto (o dime **"actualiza Semana en vivo"**) y armo el parte de la semana.
> Corre mejor el **sábado por la mañana**: las clases de la semana ya están grabadas y quedan
> sábado y domingo para lo que cierra el domingo a las 11:59 p. m.

## Qué es

**Desde el 4-nov-2026 lo primero que ve Miguel son los módulos:** en 📡 Dashboard y en 📚 Materias, una rejilla de
bloques grandes (uno por materia del período + uno de 🎯 ACAs). Cada bloque cerrado dice cuántos pendientes tiene, lo
próximo que cierra con cuenta regresiva y el estado de su ACA; al abrirlo muestra todo lo de esa materia por prioridad:
urgente (P0 o ≤ 48 h) → ACA → esta semana → clases recientes → más adelante → enlaces. Lo hecho se oculta ("ver hechas").
Sale de las mismas llaves de abajo: **el parte bien armado es lo que llena los módulos.** Debajo de la rejilla van el
encabezado del parte (título, corte, titular y alertas) y "Tu día" (3 tareas a la vista, el resto plegado). La pestaña
**🎯 ACAs** tiene una tarjeta por ACA.

El parte completo queda plegado en **Dashboard → "Ver el parte completo"**, con cuatro vistas:

| Vista | Qué muestra |
|---|---|
| 🎯 Prioridades | Cada actividad con P0-P3, cuenta regresiva, por qué importa, pasos, evidencia textual y enlaces. Check de "hecho" y estado de delegación. |
| 🎥 Clases | Una tarjeta por clase: si hubo grabación, resumen y citas del docente con minuto. |
| 🤖 Centro de mando | Las actividades agrupadas por quién las hace (🙋 solo tú · 🧠 te preparo · 🤝 juntos · 🤖 Claude) y las reglas de la semana. |
| ⏭ Próxima semana | Lo que viene, con lo estimado marcado. |

**Dónde viven los datos (y por qué):**
- `sys_week_live` → el parte. Lo escribe Claude con `SYS.injectWeek(semana)`. Va a Supabase y **no al repo**: el repo es público y el parte lleva citas de clase y notas.
- `sys_week_state` → lo que marca Miguel (hecho, estado). Va aparte para que un parte nuevo no pise un check hecho en otro dispositivo.
- Las dos llaves están en `SYNC_REGISTRY` de `cloud-sync.js`. Se guardan las 12 semanas más recientes.

## Lo que Miguel exige cada vez (18-oct-2026)

1. **Entrar a CADA una de las 5 aulas** y ver lo que ya hizo: `completionstate` de cada actividad, intentos y
   nota de cada quiz/parcial, entregas, lo que se desbloqueó y lo que apareció nuevo. Lo hecho se marca con
   `SYS.setWeekItem(id, {done:true})` (cada ítem lleva `cm` = id de CDigital para cruzarlo) y el cronograma
   de la materia con `SYS.setCrono(['materia:entrada', …], {done:true})` — Dashboard, Materias y Calendario
   leen de ahí. Un ítem con `crono` comparte el check con esa entrada en los dos sentidos. Nada se da por
   pendiente sin mirarlo. Lo que no se puede ver (formularios de Google, Dexway sin abrir) se dice.
2. **Ruta de prioridad** (`route`): pasos numerados en el orden en que conviene hacerlos, con cuándo, cuánto
   toma, por qué en ese orden y enlaces. Es la vista que se abre primero y lo primero que va en el chat.
3. **Trabajo de Investigación es un caso aparte.** El docente (Manuel Salgado) no usa el aula como los demás:
   da instrucciones por corte en clase, en su PDF "Clases ... P0" y por **mensaje de CDigital**
   (`core_message_get_conversations`), no por correo. Cada parte revisa: versión del PDF (`last-modified` /
   `content/N`), mensajes nuevos y la grabación de su clase. Fuera de lo que él pidió, en esa aula no se
   recomienda hacer nada (ni evaluaciones docentes del corte siguiente, ni Contenidos, ni ACA, ni quizzes viejos).
4. **Dexway** (inglés, 92 %): abrir `mod/lti/launch.php?id=7683852` → "Entrar" y leer el avance por unidad, sin
   iniciar lecciones. Estructura: 4 unidades × 5 lecciones + "Course review" (examen final con cámara).
5. **Plan del día (`days`)** — es lo que Miguel ve primero ("Tu día"). Cada fecha de la semana lleva `focus`
   y `tasks` con **para qué** (`why`: qué gana o qué evita, nunca "porque sí"), minutos, enlaces y `item` si
   corresponde a una actividad. Inglés va **todos los días** (2 lecciones de Dexway ≈ 50 min, marcado `est`).
   Lo hecho desaparece; lo no hecho de días anteriores se arrastra a hoy.
6. **Trabajar como estudiante, no como secretario.** Antes de mandar a "leer páginas", Claude prepara el
   material: una guía de 1 página por evaluación en el cuaderno de la materia (enlazada con `{label, nb:
   'materia:idPágina'}`), chuletas de inglés por unidad, simulacros cuando los pida. Y `advice`: 3-5 consejos
   concretos para la semana (dónde está el riesgo, qué clase priorizar cuando chocan, cuándo hacer cada quiz).

7. **Cruzar sus checks con CDigital.** Un check del Dashboard no prueba nada: el 20-oct Miguel tenía marcadas
   las Evaluaciones Docentes 2 de BI y Nube y en CDigital seguían "Responda a las preguntas" (sin enviar). Si
   CDigital no lo confirma (`completionstate`, "Usted ya ha finalizado esta actividad", nota o intento
   finalizado), se desmarca y se le dice por qué.
   **Ojo al revés:** en quizzes y parciales `completionstate` miente. El 25-oct el Parcial 1 de TI salía ✘ con
   nota en el libro de calificaciones y el intento finalizado. Un quiz se da por hecho o por pendiente mirando la
   tabla de intentos de `/mod/quiz/view.php` o `/grade/report/user/index.php`, nunca solo `completionstate`.
8. **Carpetas del Semestre 9** (`E:\Ing de Sistemas CUN\Semestre 9\<materia>`): las guías de Claude van en
   `04 Guias de estudio` como HTML que abre con doble clic; el material oficial en `01 Material oficial del curso`
   (descargarlo solo con permiso explícito de Miguel: nombre, origen y tamaño).

## Protocolo (Chrome de Miguel, con la extensión)

1. **CDigital** (Moodle CUN solo admite UNA sesión: si Miguel tiene CDigital abierto en otra ventana, pedirle que arrastre esa pestaña al grupo de Claude).
   - `core_courseformat_get_state` por curso → actividades, `completionstate`, `uservisible`.
   - `/mod/quiz/view.php?id=` de cada quiz/parcial → "Abre/Cierra", límite de tiempo, intentos. Las fechas salen de aquí, no del calendario del bloque.
   - `/grade/report/user/index.php?id=` → notas nuevas (cargarlas con `SYS.setNota`).
   - `core_message_get_conversations` → mensajes de docentes (TI da sus instrucciones por aquí).
2. **Correo CUN** (Gmail con `?authuser=miguel.barros@cun.edu.co`): `after:<lunes>` sin promociones. Leer docentes, recordatorios y resúmenes Read AI.
3. **Grabaciones**: Calendar CUN (`/calendar/r/week/AAAA/MM/DD?authuser=miguel.barros@cun.edu.co`) → adjuntos de cada evento → en `drive.google.com/drive/u/N/` `get_video_info?docid=ID&drive_originator_app=303` (sin ese parámetro da 404 desde el 1-nov-2026) → `ttsurl` → pista `asr` en `fmt=json3`. El índice `u/N` cambia cuando Miguel reinicia sesión: resolverlo con `authuser=`.
   - Leer **completas** las de materias con evaluación esa semana; para inglés basta filtrar por palabras clave y los últimos minutos.
   - "No tienes permiso" o "ya no existe" → decirlo en la tarjeta de la clase, nunca rellenar.
   - **Si el video dice "No tienes permiso", probar el Transcript del evento (16-dic-2026):** `docs.google.com/document/d/ID/mobilebasic?authuser=…` entrega el texto completo con hablante y marcas de 5 min (el editor normal lo pinta en canvas y `export` falla por CORS). Leer en partes de ~45 mil caracteres poniendo el texto en `document.body.textContent` y usando `get_page_text`.
4. **Armar el parte** (`id` = `<período>-S<n>`, ej. `26V05-S4`) con el esquema de abajo y **verificar cada cita contra el texto** antes de inyectar.
5. **Inyectar** en la pestaña real `https://cerebro.migueiro69.workers.dev/da-2026/frontend/systems.html`: `SYS.injectWeek({...})` → `CLOUD.diagnostics()` / outbox en 0 → captura del Dashboard.
6. Responder a Miguel en el chat con el resumen compacto (lo P0 primero) y anotar en `CEREBRO_STATE.md`.

**Si Miguel puede estar presentando una evaluación:** CDigital se lee solo desde su Chrome, nunca desde otro navegador (una sola sesión). No pulsar "Entrar" en Dexway: abre una ventana emergente encima de su examen.

## Esquema

```js
SYS.injectWeek({
  id, period, week, start, end,            // 'AAAA-MM-DD'
  title, cut, author, headline,            // cut = cuándo se cortó el parte ("sáb 24-oct, 9:00 a. m.")
  alerts: [{ lvl: 'p0'|'p1'|'p2', text }],
  rules:  ['...'],                         // reglas de la semana (centro de mando)
  items: [{
    id, prio: 'p0'|'p1'|'p2'|'p3', subj,   // subj = id de SUBJECTS
    kind: 'parcial'|'quiz'|'tramite'|'curso'|'material'|'entrega'|'aviso',
    mode: 'tu'|'prep'|'juntos'|'claude',
    title, due: 'AAAA-MM-DDTHH:MM', est?, weight?, why, steps: [],
    cm? /*id de CDigital*/, crono? /*'materia:entrada' del cronograma: el check se comparte*/,
    ev: [{ q /*verbatim*/, src, t? /*minuto*/ }], links: [{ label, url }],
    // Detalle de la tarea (16-dic, pedido de Miguel: «quiero todo, si tengo que colocar algo me lo des listo»).
    // Se pinta en este orden en la ficha de la materia (acordeón) y en la ventana del Dashboard:
    what?,            // qué es (si falta, sale una frase por tipo)
    needs?: [''],     // antes de empezar: qué tener a mano (tiempo, archivo, cuenta, programa)
    // steps: texto o { t, link, copy, copyLabel } (ya existía)
    fill?: [{ label, text }],  // lo que tiene que poner o pegar, completo y listo (mensaje, foro, campo de formulario)
    tips?: [''],      // ojo: errores comunes, reglas del profe, lo que baja nota
    guide?: ['']      // repaso de lo que entra (quiz/parcial)
  }],
  route: [{ item? /*id de items: hereda check, enlaces y cierre*/, subj?, title, when, mins?, why, links? }],
  days: { 'AAAA-MM-DD': { focus, tasks: [{ id, subj, title, why /*para qué*/, mins, item?, opt?, est?, links? }] } },
  advice: ['consejo concreto', …],   // links admite { label, url } o { label, nb: 'materia:idPágina' }
  classes: [{ subj, when, rec: 'ok'|'sin grabación publicada'|'grabación sin permiso', src, sum: [], ev: [], links: [] }],
  next:    [{ when, subj, text, est? }],
  acas:    [ACA, …],                 // ver abajo; si no se manda, se conservan las que ya tenía este parte.
                                    // Si se manda, van TODAS: la pestaña lee solo la semana más reciente que traiga acas
  sources: ['...']
})
```

### ACAs (`acas` del parte · pestaña 🎯 ACAs y bloque ACA de cada materia)

```js
{ id: 'aca_bi', subj: 'inteligencia_negocios', title: '', weight: '34 %',
  opens: 'AAAA-MM-DDTHH:MM', closes: 'AAAA-MM-DDTHH:MM', est: false,      // est: fecha sin publicar → se pinta ≈
  status: 'sin_publicar'|'sin_empezar'|'en_curso'|'listo'|'entregado',
  mode: 'grupo'|'individual'|'por_definir',
  group: { members: [{ name, role }], notes: '' },                        // notes = lo acordado en el chat del grupo
  next: '',                                                               // siguiente paso; vacío → el primer paso sin marcar
  steps: [{ id, text, owner: 'Miguel'|'grupo'|'Claude',
    how?: ['sub-paso explicado', …],                                      // se pinta como lista numerada bajo el paso
    links?: [{ label, url }],                                             // enlace DIRECTO a la actividad (/mod/assign/view.php?id=…)
    copy?: { label, text } | [{ label, text }],                           // botón 📋: mensajes, reseñas, rutas de archivos locales
    script?: { title, note?, label?, parts: [{ h, t }] } }],              // botón 🎬: guion en ventana aparte, letra grande
  prio?: 1, when?: 'hoy',                                                 // orden de la pestaña: prioridad primero, luego cierre
  rules: [''], ev: [{ q /*verbatim*/, src, t? }],
  links: [{ label, url } | { label, nb: 'materia:idPágina' }],
  cm: 7343030,                                                            // id de la actividad en CDigital
  crono?: 'materia:entrada' }                                             // opcional: "entregada" se comparte con el cronograma
```

- **Lo que marca Miguel** va en `sys_week_state`: `aca:<id>` ("✓ Ya la entregué") y `aca:<id>:<idPaso>` (cada paso).
  Su check explícito manda sobre `status`, igual que en las actividades.
- **Actualizar sin reinyectar el parte:** `SYS.setAca(id, patch)` fusiona campos en el ACA de la semana vigente
  (`steps` se fusiona por id de paso; `{ id, _del: true }` quita un paso; `group` se fusiona campo a campo; lo demás se
  reemplaza). Si el ACA no existe, se crea mandando al menos `subj` y `title`. Si la semana vigente no tenía ACAs, primero
  copia las de la última que las tenga. Devuelve un texto que empieza por ✅ o ❌.
- **Cada paso lleva `links` (17-dic, pedido de Miguel: «las tareas, ¿por qué no tienen los enlaces?»):** el PDF o la actividad
  del aula, y la grabación o la transcripción de la clase donde el profe lo explicó (`drive.google.com/file/d/ID/view?authuser=…`,
  `docs.google.com/document/d/ID/edit?authuser=…`). Un paso sin enlace solo si de verdad no hay recurso.
- **Leer antes de tocar:** `SYS.getAcas()` devuelve una copia de cada ACA con `_week`, `_status` (estado efectivo) y
  `_steps_done` (pasos que Miguel ya marcó).
- **Revisión rápida de cada sábado:** `SYS.getAcas()` → comparar con el aula y el chat del grupo →
  `SYS.setAca('aca_bi', { status: 'en_curso', next: '…', steps: [{ id: 's4', text: '…', owner: 'grupo' }] })`.
  Nombres de compañeros y notas del chat solo en el parte (Supabase), **nunca en el repo**.
- **Pedido de Miguel (6-nov-2026):** cada paso en **orden de ejecución**, con el **enlace directo** a la actividad de
  CDigital (no "entra a CDigital y busca") y todo lo que tenga que leer o pegar **dentro del paso** (guion, mensaje,
  reseña). Un archivo local no se puede abrir desde la página (https no abre `file://`): va su ruta en `copy` y el `how`
  dice "Win + E → pega la ruta en la barra de arriba → Enter". El guion se lee en su segunda pantalla: `script`.

**Ids:** una actividad que pasa de una semana a la siguiente conserva su `id`; así su check y su estado
siguen valiendo (el estado se guarda por id, no por semana).

**Prioridad:** P0 = cierra en menos de 48 h o bloquea una nota · P1 = cierra esta semana o desbloquea algo · P2 = importante sin fecha cercana · P3 = cuando se pueda.

## Reglas que no se negocian

1. **Nada sin fuente.** Cada actividad lleva su evidencia (cita textual con minuto, texto de CDigital o correo). Fecha sin publicar → `est: true` y el método en `why`.
2. **Las evaluaciones las presenta Miguel.** Quizzes, parciales, exámenes, evaluaciones docentes y formularios: Claude prepara (guía y simulacro con preguntas propias) y nunca responde ni envía por él. Es suplantación, y en 9.º semestre le costaría la materia.
3. **Entregables (ACA y similares) = 🤝 juntos.** Claude investiga, estructura y redacta el borrador con fuentes; Miguel lo revisa, lo hace suyo y lo entrega.
4. **Credenciales nunca en el parte** (AWS, Dexway, CUN). Se dice "están en tu correo del <fecha>".
5. **Trabajo de Investigación:** solo lo que digan el PDF "Clases ... P0" y los mensajes del docente.
6. **Toda evaluación lleva sus recursos de estudio en `links`:** primero "Abrir …", luego 📄 Guía · 🎬 Video ·
   📊 Recurso de cada tema que evalúa (`/mod/url/view.php?id=` de CDigital), y el material del docente si lo hay.
   Los enlaces se pintan a la vista, fuera del desplegable (falló el 18-oct: Miguel no encontraba de dónde estudiar).
