/* 14-WORK · Vacantes (9-dic-2026). Miguel: «quiero una sección de solo vacantes para este tipo de trabajos,
   las mejores», medidas contra un solo conjunto de habilidades, no una lista por habilidad; y (9-dic) «de Colombia,
   virtuales, aplicables desde casa», actualizadas cada día y no solo de LinkedIn.
   · Las mejores para tu rol: une las vacantes del rol del radar (data/jobs-feed.json → `rol`, 6 veces al día:
     Himalayas, Get on Board y las páginas de empleo de cada empresa; ya vienen filtradas a remoto desde Colombia) y
     las REMOTAS de la muestra de LinkedIn del mapa (data/rol-objetivo.json, leída a mano; se esconde si pasa de 30
     días). Cada una se mide contra el PERFIL PROYECTADO: lo que ya tienes (perfil del mapa o ruta terminada) y lo que
     estás aprendiendo (ruta empezada o «en progreso»). Las de las últimas 24 h llevan la marca «nueva».
   · Tu tablero: 'da_vacancies' (VDB, js/vdb.js). Aquí solo se guarda y se cambia el estado: nada se borra.
   · Las búsquedas de LinkedIn (remoto, Colombia, último día): LinkedIn prohíbe que un programa lea sus ofertas. */
const WorkVacantes = (() => {
  const ESTADOS = [['saved', 'Guardada'], ['applied', 'Postulé'], ['interview', 'Entrevista'], ['finalist', 'Finalista']];
  const LI = 'https://www.linkedin.com/jobs/search/?geoId=100876405&f_WT=2&f_TPR=r86400&sortBy=DD&keywords=';
  const BUSQUEDAS = [
    ['Automatización de procesos', LI + 'automatizaci%C3%B3n%20de%20procesos'],
    ['AI automation', LI + 'AI%20automation'],
    ['Implementation specialist', LI + 'implementation%20specialist'],
    ['Analista de implementación', LI + 'analista%20de%20implementaci%C3%B3n'],
    ['RPA', LI + 'RPA'],
    ['Power Automate', LI + 'power%20automate'],
    ['AI operations', LI + 'AI%20operations'],
    ['Onboarding specialist', LI + 'onboarding%20specialist'],
  ];
  const DIA = 864e5;
  const FAM = { implementacion: 'implementación', automatizacion: 'automatización', ia: 'IA' };
  const VISIBLES = 10;        // las mejores; el resto va plegado
  const MIN_PIDE = 4;         // una oferta que nombra menos de 4 habilidades se cuenta como si pidiera 4
  const MUESTRA_MAX = 30;     // días: después, la muestra de LinkedIn ya no se muestra
  const VIEJA = 90 * 864e5;   // el tablero pliega lo de hace más de 3 meses

  const esc = s => { const d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; };
  const norm = s => s === 'offer' ? 'finalist' : (ESTADOS.some(e => e[0] === s) ? s : 'saved');
  const clave = (t, e) => (String(t || '') + '|' + String(e || '')).toLowerCase().replace(/[^a-z0-9|]/g, '');
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const fecha = iso => { const d = new Date(String(iso).length === 10 ? iso + 'T12:00:00' : iso); return isNaN(d) ? '' : `${d.getDate()}-${MES[d.getMonth()]}-${d.getFullYear()}`; };
  const hora = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }); };
  const cuando = v => { const t = v.ts || Date.parse(v.updated_at || '') || 0; return t ? fecha(new Date(t).toISOString()) : ''; };
  const $ = id => document.getElementById(id);
  let mapa, radar;            // { d, guardado } de rol-objetivo.json y jobs-feed.json; null si no se pudo leer
  let lista = [];             // las vacantes del rol, ya medidas y ordenadas

  /* ── Perfil proyectado ── */
  function estadoDe(nombre) {
    const c = ((mapa && mapa.d.competencias) || []).find(x => x.nombre === nombre);
    const R = window.WorkRutas, r = R && R.rutaDe ? R.rutaDe(nombre) : null;
    if ((c && c.perfil === 'si') || (r && R.pct(r.id) >= 100)) return 'si';
    if ((c && c.perfil === 'progreso') || (r && (R.empezada(r.id) || R.pct(r.id) > 0))) return 'pr';
    return 'no';
  }
  const corto = n => String(n).split(' (')[0];

  function medir(v) {
    const pide = [...new Set(v.competencias || [])];
    const hab = pide.map(n => ({ n, s: estadoDe(n) }));
    const si = hab.filter(h => h.s === 'si').length, pr = hab.filter(h => h.s === 'pr').length;
    return { ...v, hab, si, pr, falta: pide.length - si - pr, pct: Math.round((si + pr * 0.5) / Math.max(pide.length, MIN_PIDE) * 100) };
  }

  function armar() {
    const vistas = new Set(), todas = [];
    const R = radar && radar.d && Array.isArray(radar.d.rol) ? radar.d.rol : [];
    R.forEach(j => {
      const k = clave(j.titulo, j.empresa);
      if (vistas.has(k)) return; vistas.add(k);
      // La edad se cuenta desde ahora, no desde la corrida del radar: «nueva» = publicada en las últimas 24 h.
      const t = Date.parse(j.fecha || ''), ms = t ? Date.now() - t : NaN, d = Math.round(ms / DIA);
      todas.push({ titulo: j.titulo, empresa: j.empresa, url: j.url, lugar: j.ubicacion || 'remoto', nivel: j.nivel, familias: j.familias || [],
        competencias: j.competencias || [], enIngles: j.enIngles, pideCarrera: j.pideCarrera, origen: 'radar', fuente: j.fuente,
        nueva: ms <= DIA, orden: t || 0,
        cuando: isNaN(ms) ? '' : (ms <= DIA ? 'publicada en las últimas 24 h' : `publicada hace ${d} día${d === 1 ? '' : 's'}`) +
          (j.deCorrida ? ` (copia del ${fecha(j.deCorrida)}: ${j.fuente} no respondió)` : ''),
        aviso: j.desdeColombiaNota || (j.elegibilidad === 'abierta' ? 'acepta Colombia o LatAm' : 'confirma si te dejan trabajar remoto desde Colombia') });
    });
    const M = mapa && mapa.d.muestra, edad = M ? Math.round((Date.now() - Date.parse(M.fecha + 'T12:00:00')) / DIA) : 999;
    // Miguel quiere solo trabajo virtual desde la casa: de la muestra entran las remotas (el mapa sigue contando todas).
    if (edad <= MUESTRA_MAX) ((mapa && mapa.d.vacantes) || []).filter(v => v.modalidad === 'remoto').forEach(v => {
      const k = clave(v.titulo, v.empresa);
      if (vistas.has(k)) return; vistas.add(k);
      todas.push({ titulo: v.titulo, empresa: v.empresa, url: v.url, lugar: v.lugar, nivel: v.nivel, familias: v.familias || [],
        competencias: v.competencias || [], origen: 'linkedin', fuente: 'LinkedIn',
        cuando: `vista el ${fecha(M.fecha)} en LinkedIn (puede haber cerrado)`, orden: Date.parse(M.fecha + 'T12:00:00') });
    });
    lista = todas.map(medir).sort((a, b) => (b.pct - a.pct) || ((a.nivel === 'senior') - (b.nivel === 'senior')) || (b.orden - a.orden));
    return { edad, M };
  }

  /* ── Pintar ── */
  function enTablero(v) { return typeof VDB !== 'undefined' && VDB.getAll().some(x => x.url === v.url || clave(x.role, x.company) === clave(v.titulo, v.empresa)); }

  function tarjeta(v, i) {
    const chips = ['si', 'pr', 'no'].flatMap(s => v.hab.filter(h => h.s === s).map(h =>
      `<span class="vb-c vb-${s}">${esc(corto(h.n))}${h.n === 'Inglés' && v.enIngles ? ' · la oferta está en inglés' : ''}</span>`)).join('');
    const fam = v.familias.map(f => FAM[f] || f).join(' + ');
    const ok = /^https?:\/\//.test(v.url || '');
    return `<li class="vb-item">
      <div class="vb-cab">
        <span class="vb-n">${i + 1}</span>
        <div class="vb-q">${v.nueva ? '<em class="vb-nueva">nueva</em>' : ''}${ok ? `<a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.titulo)}</a>` : `<b>${esc(v.titulo)}</b>`}
          <span>${esc([v.empresa, v.lugar, v.cuando].filter(Boolean).join(' · '))}</span></div>
        <div class="vb-enc"><b>${v.pct} %</b><span>encaje</span></div>
      </div>
      <div class="vb-barra" aria-hidden="true"><i style="width:${Math.min(100, v.pct)}%"></i></div>
      <p class="vb-hab">${chips || '<span class="vb-c vb-no">la oferta no nombra habilidades del mapa</span>'}</p>
      <div class="vb-pie">
        <span>Pide ${v.hab.length}: ya tienes ${v.si} · aprendiendo ${v.pr} · te faltan ${v.falta}${fam ? ' · ' + esc(fam) : ''}${v.nivel === 'senior' ? ' · senior' : v.nivel === 'junior' ? ' · junior' : ''}${v.aviso ? ' · ' + esc(v.aviso) : ''}${v.pideCarrera ? ' · pide carrera de ingeniería o afín' : ''}</span>
        ${enTablero(v) ? '<span class="vb-ya">✓ En tu tablero</span>' : `<button class="btn bo bs" data-guardar="${i}">+ Guardar en mi tablero</button>`}
      </div>
    </li>`;
  }

  function renderMejores() {
    const el = $('workMejores');
    if (!el) return;
    if (mapa === undefined || radar === undefined) { el.innerHTML = '<p class="wk-fold-nota">Leyendo las vacantes…</p>'; return; }
    const { edad, M } = armar();
    if ($('sVac')) $('sVac').textContent = lista.length;
    const comp = (mapa && mapa.d.competencias) || [];
    const est = comp.map(c => estadoDe(c.nombre));
    const pr = comp.filter((c, i) => est[i] === 'pr').map(c => corto(c.nombre));
    const abiertos = [...el.querySelectorAll('details[open][data-k]')].map(d => d.dataset.k);
    const nRadar = lista.filter(v => v.origen === 'radar').length, nLi = lista.filter(v => v.origen === 'linkedin').length;
    const nNuevas = lista.filter(v => v.nueva).length;
    const nEmp = radar && Array.isArray(radar.d.fuentes) ? radar.d.fuentes.filter(f => !/^(RemoteOK|Remotive|Jobicy|Arbeitnow|Get on Board|Himalayas)$/.test(f)).length : 0;
    const fuentes = [
      radar ? `el radar del ${fecha(radar.d.generatedAt)}, ${hora(radar.d.generatedAt)} (${nRadar}; lee 6 veces al día Himalayas, Get on Board, las páginas de empleo de ${nEmp} empresas y 4 bolsas remotas${radar.d.partial ? '; en esta corrida alguna fuente no respondió' : ''}${radar.guardado ? '; copia guardada sin conexión' : ''})` : 'el radar no se pudo leer',
      M ? (edad <= MUESTRA_MAX ? `las remotas de la muestra de LinkedIn del ${fecha(M.fecha)} (${nLi}, leída a mano)` : `la muestra de LinkedIn del ${fecha(M.fecha)} ya tiene ${edad} días: por eso no sale`) : ''
    ].filter(Boolean).join(' y ');
    el.innerHTML = `
      <p class="vb-perfil"><b>Tu perfil proyectado:</b> implementador de procesos con IA, con Ingeniería de Sistemas (cursando).
        De las ${comp.length} habilidades del rol ya tienes ${est.filter(s => s === 'si').length} y estás aprendiendo ${pr.length}${pr.length ? ` (${esc(pr.join(', '))})` : ''}.</p>
      <p class="vb-perfil">Solo trabajo <b>remoto que se puede hacer desde Colombia</b>, publicado en los últimos 30 días. ${nNuevas ? `<b>${nNuevas} nueva${nNuevas === 1 ? '' : 's'}</b> en las últimas 24 h (marca <em class="vb-nueva">nueva</em>).` : 'Ninguna nueva en las últimas 24 h.'}</p>
      <p class="vb-ley"><span class="vb-c vb-si">ya la tienes</span><span class="vb-c vb-pr">la estás aprendiendo</span><span class="vb-c vb-no">te falta</span></p>
      ${lista.length ? `<ol class="vb-lista">${lista.slice(0, VISIBLES).map(tarjeta).join('')}</ol>
      ${lista.length > VISIBLES ? `<details class="wk-plegado" data-k="vac:resto"><summary>Ver las otras ${lista.length - VISIBLES}</summary><ol class="vb-lista" start="${VISIBLES + 1}">${lista.slice(VISIBLES).map((v, i) => tarjeta(v, i + VISIBLES)).join('')}</ol></details>` : ''}`
      : '<p class="wk-fold-nota">Hoy no hay vacantes del rol en las fuentes. Usa las búsquedas de LinkedIn de abajo.</p>'}
      <p class="wk-fold-nota">Fuentes: ${fuentes}. Solo entran cargos de implementación, automatización de procesos o IA en operaciones.</p>
      <details class="wk-plegado" data-k="vac:como"><summary>Cómo se ordenan</summary>
        <p class="wk-fold-nota">Encaje = (habilidades que ya tienes + la mitad de las que estás aprendiendo) ÷ habilidades que pide la oferta. Si la oferta nombra menos de ${MIN_PIDE}, se divide entre ${MIN_PIDE}: un texto corto no te hace encajar al 100 %. A igual encaje van primero las que no son senior y las más nuevas.
        «Ya la tienes» es lo que el mapa del rol anota en tu perfil o una ruta terminada; «la estás aprendiendo», una ruta empezada (o el inglés, en progreso). En el radar, las habilidades se buscan con reglas en el texto que publica la fuente: pueden faltar algunas. En LinkedIn se leyeron a mano el ${M ? fecha(M.fecha) : '—'}.</p>
      </details>`;
    abiertos.forEach(k => { const d = el.querySelector(`details[data-k="${k}"]`); if (d) d.open = true; });
  }

  function render() {
    const el = $('workTablero');
    if (!el || typeof VDB === 'undefined') return;
    const vs = VDB.getAll().slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const fila = v => {
      const t = esc(v.role || v.title || 'Vacante sin título');
      return `<li><div class="vac-q">${/^https?:\/\//.test(v.url || '') ? `<a href="${esc(v.url)}" target="_blank" rel="noopener">${t}</a>` : `<b>${t}</b>`}` +
        `<span>${esc([v.company, v.location, cuando(v)].filter(Boolean).join(' · '))}</span></div>` +
        `<select class="inp vac-estado" data-id="${esc(v.id)}" aria-label="Estado de la vacante">${ESTADOS.map(([k, l]) => `<option value="${k}"${norm(v.status) === k ? ' selected' : ''}>${l}</option>`).join('')}</select></li>`;
    };
    const hoy = Date.now(), recientes = vs.filter(v => !v.ts || hoy - v.ts <= VIEJA), viejas = vs.filter(v => v.ts && hoy - v.ts > VIEJA);
    el.innerHTML = (recientes.length ? `<ul class="vac-lista">${recientes.map(fila).join('')}</ul>`
        : '<p class="wk-fold-nota">Todavía no guardas vacantes del rol. En «Las mejores para tu rol», «+ Guardar en mi tablero» la trae aquí y aquí le cambias el estado.</p>') +
      (viejas.length ? `<details class="wk-plegado" data-k="vac:viejas"><summary>Anteriores: ${viejas.length} de hace más de 3 meses</summary><ul class="vac-lista">${viejas.map(fila).join('')}</ul></details>` : '');
  }

  function guardar(v) {
    if (typeof VDB === 'undefined' || enTablero(v)) return;
    VDB.save({
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'v' + Date.now().toString(36),
      role: v.titulo, company: v.empresa, url: v.url, location: v.lugar, status: 'saved', ts: Date.now(),
      notes: `De «Las mejores para tu rol» · ${v.fuente} · encaje ${v.pct} % (pide ${v.hab.length}: tienes ${v.si}, aprendiendo ${v.pr}, faltan ${v.falta})`
    });
  }

  function abrir() {
    const f = $('vacantes');
    if (!f) return;
    f.open = true;
    f.scrollIntoView({ block: 'start' });
  }

  async function cargar() {
    const traer = window.WorkRol && WorkRol.traer;
    if (!traer) { mapa = radar = null; renderMejores(); return; }
    if (window.WorkRutas && !WorkRutas.datos()) await WorkRutas.cargar();
    [mapa, radar] = await Promise.all([traer('data/rol-objetivo.json'), traer('data/jobs-feed.json')]);
    renderMejores();
  }

  function init() {
    const f = $('vacantes');
    if (!f) return;
    $('workBusquedas').innerHTML = BUSQUEDAS.map(([t, u]) => `<a class="btn bo bs" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(' ');
    render();
    renderMejores();
    if (typeof VDB !== 'undefined') { const save = VDB.save.bind(VDB); VDB.save = v => { const r = save(v); render(); renderMejores(); return r; }; }
    $('workTablero').addEventListener('change', e => {
      const s = e.target.closest('.vac-estado');
      if (s && typeof VDB !== 'undefined') VDB.updateStatus(s.dataset.id, s.value);
    });
    $('workMejores').addEventListener('click', e => {
      const b = e.target.closest('[data-guardar]');
      if (b) guardar(lista[+b.dataset.guardar]);
    });
    addEventListener('hashchange', () => { if (location.hash === '#vacantes') abrir(); });
    addEventListener('storage', e => { if (e.key === 'da_vacancies') { render(); renderMejores(); } if (e.key === 'work_rutas') renderMejores(); });
    addEventListener('cloud:sync_complete', () => { render(); renderMejores(); });
    if (location.hash === '#vacantes') abrir();
    cargar();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return { render, renderMejores, abrir };
})();
window.WorkVacantes = WorkVacantes;
