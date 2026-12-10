# Plan · Candado completo del Cerebro (decidido por Miguel el 1-dic-2026)

**Meta:** que nadie sin autorización de Miguel pueda ver ninguna página, módulo ni archivo del Cerebro.

**Medido el 1-dic (navegador sin sesión):** Supabase devuelve 0 filas sin sesión (los datos guardados están protegidos).
El código, los archivos de datos y los documentos del repo se ven: el repo es público y GitHub Pages publica la raíz entera.
Hay datos personales en archivos públicos (4 archivos; ver `git grep` con la lista privada, sin escribirla aquí).

**Camino elegido:** Cloudflare Pages + Cloudflare Access (Zero Trust Free, solo el correo de Miguel) y repo privado
(un repo privado en plan gratis apaga GitHub Pages). La cuenta de Cloudflare ya existe (1-dic) y tiene un worker previo
(`engine-compartido`): no tocarlo.

## Cambio del 1-dic: Zero Trust pidió tarjeta → candado propio con un Worker (sin tarjeta)
- Zero Trust Free pidió tarjeta: descartado (Miguel no la pone).
- **Nuevo camino:** un Worker de Cloudflare (plan gratis, ya hay uno en la cuenta, sin tarjeta) sirve los archivos del Cerebro
  (Workers Static Assets, `run_worker_first`) y **no entrega ninguno** sin una cookie con la sesión de Supabase válida y del uid de Miguel.
  Sin sesión solo se ve una página mínima de inicio de sesión (sin nombre ni datos).
- Verificación sin secretos: Supabase firma las sesiones con ES256 y publica la llave en
  `https://mbuhlxypuvlxxylryjzi.supabase.co/auth/v1/.well-known/jwks.json` (kid `cc05a63e…`, comprobado contra la sesión real el 1-dic).
  El Worker la verifica con WebCrypto. Cuando la cookie vence (1 h), la página de entrada la renueva sola con la sesión guardada.
- Despliegue: Workers Builds conectado a GitHub (autorización de Miguel). El riesgo P0 y el orden de abajo siguen igual.

## Riesgo P0 · los datos que viven solo en el navegador
`localStorage` e IndexedDB son por dirección. En la dirección nueva **no aparecen**. Medido en el Chrome de Miguel el 1-dic:
62 keys sincronizadas (3,4 MB, vuelven solas desde Supabase) y **104 keys solo locales (345 KB)**, más IndexedDB
`da2026_nb` y `da2026_respaldo`. Entre las locales: cuaderno y canciones de inglés (`eng_*`), `karen_*`, `jt_radar_conocidas`,
`sys_subj_files_*`, `jue_records`, `apply_state`. **La dirección vieja no se apaga hasta pasar estos datos en cada equipo.**

## Orden (no saltarse pasos)
1. **Miguel:** Zero Trust → elegir plan Free (si pide tarjeta, parar y avisar). Workers & Pages → crear Pages → conectar GitHub (autorizar).
2. **Claude:** proyecto Pages sin build, salida = raíz del repo. Access: aplicación para `*.pages.dev` del proyecto (producción **y**
   vistas previas), política «solo el correo de Miguel», código por correo. Probar desde un navegador sin sesión: nada visible.
3. **Claude:** cambiar las direcciones fijas (`frontend/js/auth.js` emailRedirectTo, `frontend/js/core.js` BASE_URL y los textos que
   las citan); en Supabase → Auth → URL Configuration agregar la dirección nueva (Miguel o Claude con su permiso).
4. **Claude:** herramienta de mudanza: en la dirección vieja exportar TODAS las keys locales (sin tokens de sesión) + IndexedDB a un
   .json; en la nueva importarlas sin pisar lo que llega de Supabase. Probarla en preview y luego en el Chrome de Miguel.
5. **Miguel, por cada equipo/celular donde use el Cerebro:** abrir la vieja → descargar mudanza → abrir la nueva → importar.
6. Verificar en la dirección nueva (romper a propósito: sin sesión, sin red). Solo entonces: repo privado (apaga GitHub Pages),
   revisar rutinas nocturnas y `macro-snapshot.yml`, quitar los datos personales de los archivos, actualizar CLAUDE.md y accesos (INICIO.html, Plan Maestro).

## Avance 1-dic (noche)
- Hecho: `worker/portero.js` + `wrangler.jsonc` + `.assetsignore` (sirve las mismas rutas `/da-2026/...`). `core.js` y `auth.js` usan
  `location.origin`; `supabase-client.js` renueva la cookie del portero en cada token nuevo (fuera de github.io).
- Probado: `node scripts/prueba-portero.mjs` 16/16 (otro usuario, firma falsa, token alterado, vencido, otro proyecto → fuera);
  llave real de Supabase importada; `wrangler deploy --dry-run` válido; `wrangler dev`: sin sesión hasta `CLAUDE.md` manda a «Acceso privado».
- Falta: Miguel conecta GitHub en Workers & Pages → «Import a repository» → `da-2026` (Workers Builds, comando `npx wrangler deploy`).
  Después: probar en producción como extraño y con la sesión de Miguel (él escribe su contraseña), luego la mudanza (paso 4).
- **Publicado 1-dic 4:23 p. m.:** Worker `cerebro` (Workers Builds desde `main`, vistas previas apagadas, sin Access) en
  `https://cerebro.migueiro69.workers.dev`. Ataque sin sesión: 0 bytes en todas las rutas (incluidos `CLAUDE.md`, `academic-history.json`,
  `.git/config`, `wrangler.jsonc`); sesión falsa → 401. Algunos 404 «error code: 1042» los primeros minutos (propagación).
- **Por comprobar con la sesión de Miguel:** el build dice «Uploaded 535 files (1 already uploaded)» y hay ~1.814 archivos únicos en git:
  contar 404 de los archivos esperados desde su sesión antes de dar el sitio por bueno.
- **Comprobado con la sesión de Miguel (1-dic, tarde):** los 536 archivos del sitio responden 200 (los demás del árbol son
  `scraper/node_modules`, que wrangler no sube; nada del sitio los usa). `systems.html` en la dirección nueva: sesión de Miguel,
  sincronización inicial hecha, parte `26V05-S10` bajado de Supabase, cola 0, sin errores en consola.
- **Siguiente sesión:** paso 4 (herramienta de mudanza de las 104 keys locales + IndexedDB). La dirección vieja sigue pública hasta el paso 6.

## 1-dic (noche) · Dirección vieja CERRADA a pedido de Miguel
- `frontend/mudanza.html`: en github.io (o con `?exportar`) descarga `cerebro-mudanza-AAAA-MM-DD.json` con TODAS las keys de
  localStorage menos `sb-*` (sesión) y `_cloud*` (estado de sync), más IndexedDB `da2026_nb`, `da2026_respaldo` y `da2026_mus`
  (los Blob van como dataURL). En la dirección nueva solo importa y **nunca pisa** una key ni un registro que ya exista.
  Probado en preview: export → borrar → import devolvió key, imagen idéntica byte a byte e historial; la key cambiada no se pisó; la sesión no viajó.
- `deploy.yml` publica en Pages solo esa página (como `index.html`, `frontend/index.html` y `404.html`); el job `deploy` de
  `macro-snapshot.yml` quedó desactivado (`if: false`). Comprobado desde afuera: todas las rutas viejas devuelven la página de mudanza,
  sin cédula ni nombre.
- Direcciones cambiadas a `cerebro.migueiro69.workers.dev` en CLAUDE.md, reglas, prompts, frontend e `E:\CLAUDE\PROYECTOS\INICIO.html`
  (copia previa en `%TEMP%\INICIO.antes-candado.html`).
- **Pendiente:** Miguel exporta e importa en cada equipo; luego repo privado (apaga Pages del todo) y quitar datos personales de
  los archivos. El guardián nocturno en la nube ya no puede abrir el sitio sin la sesión de Miguel: revisar su chequeo de salud.
- **Bloqueo 1-dic noche:** Cloudflare dice «This project is disconnected from your Git account»: los push después del primer
  despliegue (902c100) NO se publicaron (falta `frontend/mudanza.html` en el sitio nuevo; core.js y el portero sí están).
  Arreglo (Miguel): GitHub → Settings → Applications → Cloudflare Workers and Pages → Configure → Repository access → agregar `da-2026`;
  luego en Cloudflare → cerebro → Settings → Builds, reconectar si sigue el aviso. Verificar: Deployments muestra un build de `2086535` o posterior.
- **Resuelto 1-dic noche:** Miguel agregó `da-2026` a la app de Cloudflare en GitHub (antes solo `engine-compartido`); el aviso de desconexión desapareció.
- **Mudanza del Chrome principal HECHA (1-dic noche):** las 163 keys exportables de la dirección vieja están en la nueva (0 faltan,
  comprobado key por key); IndexedDB igual en las dos (`da2026_nb`: 160 imágenes, 19 adjuntos, 4 historial; `da2026_respaldo`: 1). Outbox vacía.
- **Falta (paso 6):** preguntar a Miguel si usa el Cerebro en otro equipo o celular (mudar ahí antes de cerrar Pages del todo);
  luego repo privado (revisar antes: app «Claude» de GitHub y rutinas en la nube, minutos de Actions de `macro-snapshot`), y quitar
  datos personales de `CLAUDE.md`, `frontend/data/academic-*.json` y `frontend/js/music.js`.

## Diagnóstico «que funcione en cualquier equipo» (1-dic noche)
- **Viaja sola a cualquier equipo:** las 74 keys de `SYNC_REGISTRY` + `fin_*` (Sistemas, finanzas, cuadernos de notas/sistemas/trabajo,
  objetivos, prompts…), tablas propias (`sys_tasks`, `sys_class_sessions`, `da_vacancies`), inglés (`09_sync.js`: `eng_nb`, `eng_song`,
  `eng_srs`…), AI Dojo y AI Engine (sync propio) y las fotos de cuadernos (Storage).
- **Se queda en el navegador (no aparece en otro equipo):** fichas de adjuntos de materia `sys_subj_files_*` (el archivo sí está en
  Storage), progreso de 4-RUT (`ruta_state`, `ruta_start`), 2-APP (`apply_state`, `apply_checklist*`), récords y ajustes de juegos
  (`jue_*`), lista de ofertas vistas del radar (`jt_radar_conocidas`), `e2` (27K, sin dueño en el código actual), restos viejos `da2026_*`.
  El resto son cachés y preferencias de pantalla (no importan). `karen_*` es de Sistema Karen (otro proyecto), no del Cerebro.
- **Riesgo iPhone/Safari:** borra el localStorage de un sitio tras 7 días sin abrirlo (ITP); lo que no viaja a la nube se perdería.
- **Arreglado hoy:** el chequeo de salud del guardián leía `macro-co.json` del sitio (ahora daría 302 → rojo); lee el repo y exige 302 sin sesión.
- **Hecho 10-dic:** Site URL en workers.dev y `/entrar` en Redirect URLs. Antes decía: Supabase → Authentication → URL Configuration: Site URL y Redirect URLs a
  `https://cerebro.migueiro69.workers.dev/da-2026/frontend/` (hoy los correos de «olvidé mi contraseña» llevarían a la dirección cerrada).
  No se pudo leer: el panel de Supabase pedía iniciar sesión.
- **Siguiente sesión recomendada:** sumar a la nube las keys de la lista «se queda en el navegador» que son datos de Miguel
  (adjuntos, 4-RUT, 2-APP, juegos, radar), con prueba de comportamiento en dos navegadores (escribir en uno, ver en el otro).
