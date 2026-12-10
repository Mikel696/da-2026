/* 14-WORK · Vacantes (9-dic-2026): lo que quedó de 5-JOB al unirlo aquí, por decisión de Miguel.
   · Tu tablero: las vacantes de 'da_vacancies' (VDB, js/vdb.js). Aquí solo se cambia el estado: nada se borra.
   · Las búsquedas de LinkedIn del rol objetivo: las mismas con que se armó el mapa del rol (24-nov).
   · El radar diario (js/jobs-radar.js, lee data/jobs-feed.json): se carga al abrir la sección.
   No se pasó lo de 5-JOB que apuntaba al perfil anterior (Computrabajo, portales y estrategia de cuentas por pagar). */
const WorkVacantes = (() => {
  const ESTADOS = [['saved', 'Guardada'], ['applied', 'Postulé'], ['interview', 'Entrevista'], ['finalist', 'Finalista']];
  const LI = 'https://www.linkedin.com/jobs/search/?geoId=100876405&sortBy=DD&keywords=';
  const BUSQUEDAS = [
    ['AI automation', LI + 'AI%20automation&f_TPR=r2592000'],
    ['Automatización de procesos', LI + 'automatizaci%C3%B3n%20de%20procesos&f_TPR=r2592000'],
    ['Implementation specialist', LI + 'implementation%20specialist&f_TPR=r2592000'],
    ['Analista de implementación', LI + 'analista%20de%20implementaci%C3%B3n&f_TPR=r2592000'],
    ['Automatización de procesos · esta semana', LI + 'automatizaci%C3%B3n%20de%20procesos&f_TPR=r604800'],
  ];
  const esc = s => { const d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; };
  const norm = s => s === 'offer' ? 'finalist' : (ESTADOS.some(e => e[0] === s) ? s : 'saved');
  const cuando = v => { const t = v.ts || Date.parse(v.updated_at || '') || 0; return t ? new Date(t).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
  const $ = id => document.getElementById(id);
  let radarListo = false;

  function render() {
    const el = $('workTablero');
    if (!el || typeof VDB === 'undefined') return;
    const vs = VDB.getAll().slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
    if ($('sVac')) $('sVac').textContent = vs.length;
    el.innerHTML = vs.length
      ? `<ul class="vac-lista">${vs.map(v => {
          const t = esc(v.role || v.title || 'Vacante sin título');
          return `<li><div class="vac-q">${/^https?:\/\//.test(v.url || '') ? `<a href="${esc(v.url)}" target="_blank" rel="noopener">${t}</a>` : `<b>${t}</b>`}` +
            `<span>${esc([v.company, v.location, cuando(v)].filter(Boolean).join(' · '))}</span></div>` +
            `<select class="inp vac-estado" data-id="${esc(v.id)}" aria-label="Estado de la vacante">${ESTADOS.map(([k, l]) => `<option value="${k}"${norm(v.status) === k ? ' selected' : ''}>${l}</option>`).join('')}</select></li>`;
        }).join('')}</ul>`
      : '<p class="wk-fold-nota">Tu tablero está vacío. Desde el radar, «+ A mi tablero» guarda una vacante aquí.</p>';
  }

  function abrir() {
    const f = $('vacantes');
    if (!f) return;
    f.open = true;
    f.scrollIntoView({ block: 'start' });
  }

  function init() {
    const f = $('vacantes');
    if (!f) return;
    $('workBusquedas').innerHTML = BUSQUEDAS.map(([t, u]) => `<a class="btn bo bs" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(' ');
    render();
    // El radar guarda con VDB.save: el tablero se repinta al instante.
    if (typeof VDB !== 'undefined') { const save = VDB.save.bind(VDB); VDB.save = v => { const r = save(v); render(); return r; }; }
    $('workTablero').addEventListener('change', e => {
      const s = e.target.closest('.vac-estado');
      if (s && typeof VDB !== 'undefined') VDB.updateStatus(s.dataset.id, s.value);
    });
    f.addEventListener('toggle', () => { if (f.open && !radarListo && window.JOBRADAR) { radarListo = true; JOBRADAR.init(); } });
    addEventListener('hashchange', () => { if (location.hash === '#vacantes') abrir(); });
    addEventListener('storage', e => { if (e.key === 'da_vacancies') render(); });
    if (location.hash === '#vacantes') abrir();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return { render, abrir };
})();
window.WorkVacantes = WorkVacantes;
