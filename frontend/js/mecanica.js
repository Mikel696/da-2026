// 20-MEC · Garaje. Tres vistas de la moto (SVG por piezas), ficha emergente con relaciones, plan del viaje y explicaciones técnicas.
const MEC = (() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const VISTAS = ['izquierda', 'derecha', 'manubrio'];
  const NOMBRE_VISTA = { izquierda: 'lado izquierdo', derecha: 'lado derecho', manubrio: 'manubrio' };
  let D = null, C = null, PL = null, PR = null, TEC = [], svg = null, vbBase = null, anim = 0, elegida = null, vista = 'izquierda', rayosOn = false;
  const SVG = {}, EN = {};                                   // texto de cada vista y las piezas que dibuja

  // ── dibujo y zoom
  const grupos = id => svg ? [...svg.querySelectorAll(`.pieza[data-pieza="${CSS.escape(id)}"]`)] : [];
  function caja(id){
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    grupos(id).forEach(g => { const b = g.getBBox(); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); });
    if (!isFinite(x0)) return vbBase;
    const pad = Math.max(60, (x1 - x0) * .25, (y1 - y0) * .25);
    let w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2;
    const r = vbBase[2] / vbBase[3];
    if (w / h > r) h = w / r; else w = h * r;
    if (w < vbBase[2] * .55){ w = vbBase[2] * .55; h = w / r; }
    w = Math.min(w, vbBase[2]); h = Math.min(h, vbBase[3]);
    let cx = (x0 + x1) / 2;
    if (!matchMedia('(max-width: 820px)').matches) cx += w * .18;   // la ficha tapa la derecha: corre la pieza a la izquierda
    return [cx - w / 2, (y0 + y1) / 2 - h / 2, w, h];
  }
  function irA(dest){
    const ini = svg.getAttribute('viewBox').split(' ').map(Number);
    cancelAnimationFrame(anim);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches){ svg.setAttribute('viewBox', dest.join(' ')); return; }
    const t0 = performance.now(), dur = 520, ease = t => 1 - Math.pow(1 - t, 3);
    const paso = now => {
      const t = Math.min(1, (now - t0) / dur), k = ease(t);
      svg.setAttribute('viewBox', ini.map((v, i) => (v + (dest[i] - v) * k).toFixed(1)).join(' '));
      if (t < 1) anim = requestAnimationFrame(paso);
    };
    anim = requestAnimationFrame(paso);
  }
  function mostrar(v){
    vista = v;
    cancelAnimationFrame(anim);
    $('#lienzo').innerHTML = SVG[v];
    svg = $('#lienzo svg');
    vbBase = svg.getAttribute('viewBox').split(' ').map(Number);
    svg.querySelectorAll('.pieza').forEach(g => g.setAttribute('aria-label', (D.piezas[g.dataset.pieza] || {}).nombre || g.dataset.pieza));
    document.querySelectorAll('[data-vista]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.vista === v)));
    $('#escenario').setAttribute('aria-label', 'Tu moto, ' + NOMBRE_VISTA[v]);
    const hay = !!svg.querySelector('.oculta');
    $('#rayos').hidden = !hay;
    rayos(hay && rayosOn);
  }
  function rayos(on){
    if (!svg) return;
    svg.classList.toggle('rayos', on);
    $('#rayos').setAttribute('aria-pressed', String(on));
    svg.querySelectorAll('.oculta').forEach(g => g.setAttribute('tabindex', on ? '0' : '-1'));
  }
  const vistaDe = id => EN[vista].has(id) ? vista : VISTAS.find(v => EN[v].has(id));

  // ── ficha emergente
  const fuente = (f, pag) => {
    const F = f && D.fuentes[f]; if (!F) return '';
    return `<span class="fuente">Fuente: <a href="${esc(F.url)}" target="_blank" rel="noopener">${esc(F.nombre)}</a>${pag ? ', ' + esc(pag) : ''}</span>`;
  };
  const item = x => `<li>${esc(x.t)}${x.general ? '<span class="general">explicación general</span>' : ''}${fuente(x.fuente, x.pag)}</li>`;
  const lista = (arr, vacio) => arr && arr.length ? `<ul>${arr.map(item).join('')}</ul>` : `<p class="vacio">${esc(vacio)}</p>`;
  const peso = n => '$' + Number(n).toLocaleString('es-CO');
  const chip = id => { const p = D.piezas[id]; if (!p) return '';
    const v = EN[vista].has(id) ? vista : VISTAS.find(x => EN[x].has(id));
    return `<button type="button" class="chip" data-ir="${esc(id)}">${esc(p.nombre)}${v && v !== vista ? `<small>${esc(NOMBRE_VISTA[v])}</small>` : ''}</button>`; };

  function panelQue(p){
    let h = `<p class="que">${esc(p.que || 'La ficha de esta pieza está en camino.')}</p>`;
    if (p.analogia) h += `<p class="analogia"><b>Piénsalo así.</b> ${esc(p.analogia)}</p>`;
    if (p.seguridad) h += `<p class="seguridad">${esc(p.seguridad)}</p>`;
    if (p.sirve) h += `<h3>Para qué sirve</h3><p>${esc(p.sirve)}</p>`;
    if (p.en_tu_moto) h += `<div class="tuya"><h3>En tu moto</h3><p>${esc(p.en_tu_moto)}</p></div>`;
    return h;
  }
  function panelHacer(id, p){
    let h = '';
    const yo = PL ? PL.yo.filter(t => t.pieza === id) : [];
    if (yo.length) h += `<div class="yo-ficha"><h3>Lo puedes hacer tú</h3>${yo.map(t => `<p><b>${esc(t.t)}</b> · ${esc(t.nivel)}, ${esc(t.tiempo)}</p>`).join('')}
      <button type="button" class="enlace" data-sec="yo">Ver el paso a paso en Lo hago yo</button></div>`;
    h += `<h3>Arreglar</h3>${lista(p.arreglar, p.pendiente || 'Nada que agregar por ahora.')}`;
    if (p.mejorar && p.mejorar.length) h += `<h3>Mejorar</h3>${lista(p.mejorar)}`;
    if (p.modificar && p.modificar.length) h += `<h3>Modificar</h3>${lista(p.modificar)}`;
    if (p.fabrica && p.fabrica.length) h += `<h3>Datos de fábrica</h3><table class="fabrica"><tbody>${p.fabrica.map(f =>
      `<tr><th>${esc(f.dato)}</th><td>${f.valor == null ? '<span class="vacio">Sin fuente todavía</span>' : esc(f.valor) + fuente(f.fuente, f.pag)}</td></tr>`).join('')}</tbody></table>`;
    const tec = TEC.filter(t => t.piezas.includes(id));
    if (tec.length) h += `<h3>Para entender más</h3><p>${tec.map(t => `<button type="button" class="enlace" data-tec="${esc(t.id)}">${esc(t.t)}</button>`).join(' · ')}</p>`;
    return h;
  }
  function panelComprar(id){
    let h = '';
    const plan = PL ? PL.comprar.map(c => [c, c.items.filter(i => i.pieza === id)]).filter(([, it]) => it.length) : [];
    if (plan.length) h += `<h3>En tu plan</h3><ul class="plan-ficha">${plan.map(([c, it]) => it.map(i =>
      `<li><span class="lugar d-${esc(c.donde)}">${esc(c.nombre)}</span>${esc(i.que)}${i.ref ? ` <a href="${esc(i.ref)}" target="_blank" rel="noopener">Ver en Amazon</a>` : ''}</li>`).join('')).join('')}</ul>`;
    const ml = PR ? PR.filas.filter(r => r.pieza === id) : [];
    if (ml.length) h += `<h3>En Mercado Libre</h3><ul class="plan-ficha">${ml.map(r => `<li><span class="lugar prio-${esc(r.prio)}">${esc(PR.prios[r.prio])}</span>${esc(r.r)}: <a href="${esc(r.ml.u)}" target="_blank" rel="noopener">${peso(r.ml.p)}</a></li>`).join('')}</ul>
      <button type="button" class="enlace" data-sec="precios">Ver la lista de Mercado Libre</button>`;
    const cat = comprasDe(id);
    if (cat.length) h += `<h3>${ml.length ? 'Más opciones en el catálogo general' : 'En el catálogo'}</h3><ul class="comprar">${cat.map(it => { const b = it.ops[0];
      return `<li><b>${esc(it.nombre)}</b>${b ? ` · ${esc(b.nivel)}: <a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.precio)} en ${esc(b.tienda)}</a>` : ''}</li>`; }).join('')}</ul>
      <button type="button" class="enlace" data-comprar="${esc(id)}">Ver cómo pedirla y qué revisar</button>`;
    return h || '<p class="vacio">No hay que comprarle nada por ahora.</p>';
  }
  function ficha(id){
    const p = D.piezas[id]; if (!p) return;
    $('#fichaTit').textContent = p.nombre;
    $('#fichaSist').textContent = D.sistemas[p.sistema] || '';
    const dibujada = VISTAS.some(v => EN[v].has(id));
    $('#fichaRel').innerHTML = (p.rel && p.rel.length ? `<span class="rel-t">Se relaciona con</span>${p.rel.map(chip).join('')}` : '')
      + (dibujada ? '' : '<span class="rel-t">Esta pieza no está en los dibujos.</span>');
    const P = { que: panelQue(p), falla: lista(p.falla, 'Sin datos todavía.'), hacer: panelHacer(id, p), comprar: panelComprar(id) };
    $('#fichaCuerpo').innerHTML = Object.entries(P).map(([k, v], i) => `<div class="panel" data-panel="${k}" ${i ? 'hidden' : ''}>${v}</div>`).join('');
    $('#ficha').querySelectorAll('[data-tab]').forEach((b, i) => b.setAttribute('aria-selected', String(!i)));
    if (!$('#ficha').open) $('#ficha').show();
    $('#fichaCuerpo').scrollTop = 0;
  }

  function elegir(id){
    if (!D.piezas[id]) return;
    const v = vistaDe(id);
    if (v && v !== vista) mostrar(v);
    if (v && D.piezas[id].oculta && !svg.classList.contains('rayos')) rayos(true);
    elegida = id;
    svg.classList.toggle('foco', !!v);
    svg.querySelectorAll('.pieza').forEach(g => g.classList.toggle('elegida', g.dataset.pieza === id));
    ficha(id);
    if (v) requestAnimationFrame(() => irA(caja(id)));
    $('#cinta').hidden = true;
  }
  function soltar(){
    elegida = null;
    if (svg){ svg.classList.remove('foco'); svg.querySelectorAll('.pieza.elegida').forEach(g => g.classList.remove('elegida')); irA(vbBase); rayos(rayosOn && !!svg.querySelector('.oculta')); }
    if ($('#ficha').open) $('#ficha').close();
  }
  const irDibujo = id => { elegir(id); $('#escenario').scrollIntoView({behavior: 'smooth', block: 'start'}); };

  function luz(id, on){ grupos(id).forEach(g => g.classList.toggle('luz', on)); }
  function cablear(){
    const L = $('#lienzo'), cinta = $('#cinta');
    L.addEventListener('pointerover', e => {
      const g = e.target.closest('.pieza'); if (!g) return;
      luz(g.dataset.pieza, true);
      if (!elegida){ cinta.textContent = (D.piezas[g.dataset.pieza] || {}).nombre || ''; cinta.hidden = false; }
    });
    L.addEventListener('pointerout', e => {
      const g = e.target.closest('.pieza'); if (!g) return;
      if (!g.contains(e.relatedTarget)) luz(g.dataset.pieza, false);
      cinta.hidden = true;
    });
    L.addEventListener('pointermove', e => { cinta.style.left = e.clientX + 'px'; cinta.style.top = e.clientY + 'px'; });
    L.addEventListener('click', e => { const g = e.target.closest('.pieza'); if (g) elegir(g.dataset.pieza); else if (elegida) soltar(); });
    L.addEventListener('keydown', e => { const g = e.target.closest('.pieza');
      if (g && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); elegir(g.dataset.pieza); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#ficha').open && !$('#amz').open) soltar(); });
    $('#cerrar').addEventListener('click', soltar);
    $('#ficha').addEventListener('click', e => {
      const t = e.target.closest('[data-tab]');
      if (t){ $('#ficha').querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', String(x === t)));
        $('#fichaCuerpo').querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== t.dataset.tab); return; }
      const r = e.target.closest('[data-ir]'); if (r){ elegir(r.dataset.ir); return; }
      const c = e.target.closest('[data-comprar]'); if (c){ irComprar(c.dataset.comprar); return; }
      const q = e.target.closest('[data-tec]'); if (q){ irTec(q.dataset.tec); return; }
      const pl = e.target.closest('[data-plan]'); if (pl){ irPlan(pl.dataset.plan); return; }
      const sc = e.target.closest('[data-sec]'); if (sc) irSec(sc.dataset.sec);
    });
    $('#rayos').addEventListener('click', () => { rayosOn = !svg.classList.contains('rayos'); rayos(rayosOn); });
    document.querySelectorAll('[data-vista]').forEach(b => b.addEventListener('click', () => { soltar(); mostrar(b.dataset.vista); }));
    $('.secciones').addEventListener('click', e => {
      const c = e.target.closest('[data-comprar]'); if (c){ irComprar(c.dataset.comprar); return; }
      const q = e.target.closest('[data-tec]'); if (q){ irTec(q.dataset.tec); return; }
      const sc = e.target.closest('[data-sec]'); if (sc){ irSec(sc.dataset.sec); return; }
      const x = e.target.closest('[data-ir]'); if (x) irDibujo(x.dataset.ir);
    });
  }

  const abrir = sel => { const d = $(sel); d.open = true; return d; };
  function irTec(id){ abrir('#tecnica'); const d = document.getElementById('tec-' + id); if (d){ d.open = true; d.scrollIntoView({behavior: 'smooth', block: 'start'}); } }
  function irSec(id){ const d = abrir('#' + id); d.scrollIntoView({behavior: 'smooth', block: 'start'}); }
  function irPlan(p){ const d = abrir('#plan'); planTab(p); d.scrollIntoView({behavior: 'smooth', block: 'start'}); }

  // ── todas las piezas
  function indice(){
    const porSist = {};
    Object.keys(D.piezas).forEach(id => (porSist[D.piezas[id].sistema] ||= []).push(id));
    $('#indice').innerHTML = Object.keys(D.sistemas).filter(s => porSist[s]).map(s =>
      `<div class="grupo"><h3>${esc(D.sistemas[s])}</h3>${porSist[s].map(chip).join('')}</div>`).join('');
  }

  // ── catálogo y mantenimiento
  const comprasDe = id => C ? C.grupos.flatMap(g => g.items).filter(it => it.pieza === id) : [];
  const nivCls = n => (n === 'Mejor' || n === 'Recomendada') ? 'mejor' : n === 'Tipo original' ? 'orig' : '';
  const video = v => v ? `<span class="video">Tutorial: <a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.t)}</a> (${esc(v.canal)}, YouTube)</span>` : '';
  function tienda(grupo){
    $('#compFiltros').querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.g === grupo)));
    const g = C.grupos.find(x => x.id === grupo) || C.grupos[0];
    $('#compLista').innerHTML = g.items.map(it => `<article class="etiqueta">
      <h3>${esc(it.nombre)}</h3><p class="buscar">${esc(it.buscar)}</p>
      ${it.pedir ? `<p class="pedir"><b>Cómo pedirla</b>${esc(it.pedir)}</p>` : ''}
      ${it.tambien ? `<p class="tambien"><b>También sirve la de</b>${esc(it.tambien.motos)} <span>(${esc(it.tambien.fuente)})</span></p>` : ''}
      ${it.verificar ? `<details class="revisa"><summary>Antes de pagar, revisa</summary><ul>${it.verificar.map(v => `<li>${esc(v)}</li>`).join('')}</ul></details>` : ''}
      ${it.ops.length ? it.ops.map(o => `<div class="op"><span class="niv ${nivCls(o.nivel)}">${esc(o.nivel)}</span>
        <span class="tit">${esc(o.t)}</span><span class="pre">${esc(o.precio)}</span>
        <span class="donde-o">${esc(o.tienda)} · ${esc(C.corte)}</span>
        <a href="${esc(o.url)}" target="_blank" rel="noopener">Ver y comprar</a>
        ${o.nota ? `<span class="nt">${esc(o.nota)}</span>` : ''}</div>`).join('')
        : '<p class="sin">Sin opción publicada en línea: pídela en un almacén Honda.</p>'}
      ${it.guia ? `<details class="guia"><summary>${esc(it.guia.titulo)}</summary><ol>${it.guia.pasos.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ol>
        ${it.guia.no_pintar ? `<p class="ojo">${esc(it.guia.no_pintar)}</p>` : ''}<span class="fuente">${esc(it.guia.fuente)} <a href="${esc(it.guia.url)}" target="_blank" rel="noopener">Ver la ficha de Pintuco</a></span></details>` : ''}
      ${it.ojo ? `<p class="ojo">${esc(it.ojo)}</p>` : ''}${video(it.tutorial)}
      ${it.pieza ? `<button type="button" class="enlace" data-ir="${esc(it.pieza)}">Ver la pieza en la moto</button>` : ''}</article>`).join('');
  }
  function irComprar(pieza){
    const g = C && C.grupos.find(x => x.items.some(it => it.pieza === pieza)); if (!g) return;
    abrir('#comprar'); tienda(g.id);
    const art = [...$('#compLista').children].find(a => a.querySelector(`[data-ir="${CSS.escape(pieza)}"]`));
    (art || $('#comprar')).scrollIntoView({behavior: 'smooth', block: 'start'});
  }
  function mantenimiento(){
    const M = C.mantenimiento, hechas = leer('mec_mant', {});
    $('#mantNota').textContent = M.nota + ' ' + M.marcas;
    const fila = (t, k) => { const id = k + ':' + t.tarea, f = hechas[id];
      return `<li class="${f ? 'hecha' : ''}" data-id="${esc(id)}"><input type="checkbox" aria-label="Hecho: ${esc(t.tarea)}" ${f ? 'checked' : ''}>
        <b>${esc(t.tarea)}</b><span class="cada">${esc(t.cada)}</span>${t.honda ? `<span class="cada honda">Honda: ${esc(t.honda)}</span>` : ''}
        <p>${esc(t.como)}</p>${t.ojo ? `<p class="ojo">${esc(t.ojo)}</p>` : ''}
        <span class="fuente">${/general|propietario/i.test(t.pag) ? esc(t.pag) : 'Manual de taller Honda, ' + esc(t.pag)}${f ? ' · hecho el ' + esc(f) : ''}</span>
        ${video(t.video)}${t.pieza ? `<button type="button" class="enlace" data-ir="${esc(t.pieza)}">Ver la pieza</button>` : ''}</li>`; };
    $('#mantTu').innerHTML = M.tu.map(t => fila(t, 'tu')).join('');
    $('#mantMec').innerHTML = M.mecanico.map(t => fila(t, 'mec')).join('');
  }
  function compras(){
    if (!C){ $('#comprar').hidden = true; $('#mant').hidden = true; return; }
    $('#compFuente').textContent = C.fuente;
    $('#compAlmacen').innerHTML = (C.almacen || []).map(x => `<li>${esc(x)}</li>`).join('');
    $('#compFiltros').innerHTML = C.grupos.map(g => `<button type="button" role="tab" data-g="${esc(g.id)}">${esc(g.nombre)}</button>`).join('');
    $('#compFiltros').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) tienda(b.dataset.g); });
    tienda(C.grupos[0].id);
    mantenimiento();
    $('#mant').addEventListener('change', e => {
      const li = e.target.closest('li[data-id]'); if (!li) return;
      const h = leer('mec_mant', {});
      if (e.target.checked) h[li.dataset.id] = new Date().toLocaleDateString('es-CO'); else delete h[li.dataset.id];
      guardar('mec_mant', h); mantenimiento();
    });
  }

  // ── diagnóstico y tu moto
  function bloques(){
    const g = D.diagnostico, hechas = leer('mec_diag', {});
    $('#sintoma').textContent = g.sintoma;
    $('#comprobado').innerHTML = g.comprobado.map(x => `<li>${esc(x)}</li>`).join('');
    $('#pistaDiag').innerHTML = esc(g.pista) + fuente(g.pista_fuente, g.pista_pag);
    $('#pruebas').innerHTML = g.pruebas.map(t => `<li class="${hechas[t.id] ? 'hecha' : ''}" data-id="${esc(t.id)}">
      <span class="pt-t">${esc(t.t)}</span><span class="pt-p">${esc(t.por)}</span>
      <span class="pt-a"><span class="costo">${esc(t.costo)}</span>${fuente(t.fuente, t.pag)}
        <button type="button" class="enlace" data-ir="${esc(t.pieza)}">Ver la pieza</button>
        <label><input type="checkbox" ${hechas[t.id] ? 'checked' : ''}> Ya la hice</label></span></li>`).join('');
    $('#pruebas').addEventListener('change', e => {
      const li = e.target.closest('li'); if (!li) return;
      const h = leer('mec_diag', {});
      if (e.target.checked) h[li.dataset.id] = true; else delete h[li.dataset.id];
      li.classList.toggle('hecha', e.target.checked); guardar('mec_diag', h);
    });
    $('#necesita').innerHTML = D.necesita.map(n => `<li><b>${esc(n.que)}</b><span>${esc(n.por_que)}</span>
      <button type="button" class="enlace" data-ir="${esc(n.pieza)}">Ver la pieza</button></li>`).join('');
    $('#original').innerHTML = D.tu_moto.original.map(x => `<li>${esc(x)}</li>`).join('');
    $('#cambiado').innerHTML = D.tu_moto.cambiado.map(x => `<li>${esc(x)}</li>`).join('');
    $('#tuFuente').textContent = D.tu_moto.fuente;
  }

  // ── mi plan del viaje
  function planTab(p){
    $('#planTabs').querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.p === p)));
    document.querySelectorAll('[data-pp]').forEach(x => x.hidden = x.dataset.pp !== p);
  }
  function maleta(){
    const M = PL && PL.maleta; if (!M){ $('#yoMaleta').hidden = true; return; }
    const h = leer('mec_maleta', {});
    const caja = (id, q, sub) => `<li class="${h[id] ? 'listo' : ''}"><label><input type="checkbox" data-mal="${esc(id)}" ${h[id] ? 'checked' : ''}><b>${esc(q)}</b></label>${sub || ''}</li>`;
    const grupo = (t, lis, cls) => `<section class="mal-g${cls ? ' ' + cls : ''}"><h4>${esc(t)}</h4><ul>${lis.join('')}</ul></section>`;
    const llevar = M.llevar.map(g => grupo(g.t, g.items.map(i => caja(i.id, i.q, `<span>${esc(i.para)}</span>`))));
    const amz = PL.comprar.find(c => c.donde === 'amazon');
    const repA = amz ? amz.items.map((i, k) => caja('amz-' + k, i.que, i.ref ? `<a href="${esc(i.ref)}" target="_blank" rel="noopener">Ver en Amazon</a>` : '')) : [];
    const repM = PR ? PR.filas.filter(r => r.prio === 'si' || r.prio === 'util' || r.prio === 'cond').map(r => caja('ml-' + r.id, r.r + (r.prio === 'cond' ? ' (solo si hace falta)' : ''), `<a href="${esc(r.ml.u)}" target="_blank" rel="noopener">${esc(r.ml.t)} · ${peso(r.ml.p)}</a>`)) : [];
    const repP = M.repuestos_pueblo.map(i => caja(i.id, i.q, `<span>${esc(i.para)}</span>`));
    const no = grupo('No lo lleves', M.no.map(i => `<li><b>${esc(i.q)}</b><span>${esc(i.para)}</span></li>`), 'mal-no');
    $('#maletaLlevar').innerHTML = llevar.join('') + no;
    $('#maletaRep').innerHTML = grupo('De Amazon', repA) + grupo('De Mercado Libre', repM) + grupo('Del almacén o el pueblo', repP);
    const ids = [...$('#yoMaleta').querySelectorAll('[data-mal]')], listos = ids.filter(x => x.checked).length;
    $('#maletaCuenta').textContent = `${listos} de ${ids.length} listos`;
    $('#maletaNota').textContent = M.nota;
  }
  function yo(){
    if (!PL || !PL.yo){ $('#yo').hidden = true; return; }
    const h = leer('mec_yo', {});
    const fila = id => PR && PR.filas.find(r => r.id === id);
    const tarea = t => { const abierta = $(`[data-yot="${CSS.escape(t.t)}"]`); const reps = (t.rep || []).map(fila).filter(Boolean);
      return `<details class="yo${h[t.t] ? ' hecha' : ''}" data-yot="${esc(t.t)}"${abierta && abierta.open ? ' open' : ''}><summary><b>${esc(t.t)}</b><span class="niv n-${esc(t.nivel.toLowerCase())}">${esc(t.nivel)}</span><span class="tiempo">${esc(t.tiempo)}</span>${h[t.t] ? `<span class="ok">Hecha el ${esc(h[t.t])}</span>` : ''}</summary>
      <div class="yo-necesitas"><p><b>Herramientas:</b> ${esc(t.herr)}</p>${reps.length ? `<p><b>Repuestos:</b> ${reps.map(r => `<a href="${esc(r.ml.u)}" target="_blank" rel="noopener">${esc(r.r)} (${peso(r.ml.p)})</a>`).join(' · ')}</p>` : ''}</div>
      ${t.por ? `<p class="yo-por">${esc(t.por)}</p>` : ''}
      <ol class="yo-pasos">${t.pasos.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      <div class="yo-check"><p class="yo-bien"><b>Quedó bien si:</b> ${esc(t.bien)}</p>${t.errores && t.errores.length ? `<p class="yo-err"><b>Errores comunes:</b></p><ul>${t.errores.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
      <div class="yo-pie">${t.general ? '<span class="general">explicación general</span>' : ''}${fuente(t.fuente, t.pag)}<button type="button" class="enlace" data-ir="${esc(t.pieza)}">Ver la pieza</button>
      <label><input type="checkbox" data-yo="${esc(t.t)}" ${h[t.t] ? 'checked' : ''}> Ya la hice</label></div></details>`; };
    $('#yoLista').innerHTML = PL.yo.filter(t => !t.despues).map(tarea).join('');
    $('#yoDespues').innerHTML = PL.yo.filter(t => t.despues).map(tarea).join('');
    $('#yoHerr').innerHTML = PL.herramientas.map(x => { const r = x.ml && fila(x.ml);
      return `<li><b>${esc(x.n)}</b><span>${esc(x.para)}</span>${x.sust ? `<span class="sust">${esc(x.sust)}</span>` : ''}${r ? `<a href="${esc(r.ml.u)}" target="_blank" rel="noopener">Si te falta: ${esc(r.ml.t)} (${peso(r.ml.p)})</a>` : ''}${fuente(x.fuente, x.pag)}</li>`; }).join('');
  }
  function plan(){
    if (!PL){ $('#plan').hidden = true; $('#yo').hidden = true; return; }
    $('#planComo').textContent = PL.como + ' Datos al ' + PL.corte + '.';
    $('#planComprar').innerHTML = PL.comprar.map(c => `<section class="donde-col d-${esc(c.donde)}"><h3>${esc(c.nombre)}</h3><p class="por">${esc(c.por)}${c.fuente ? ` <a href="${esc(c.fuente)}" target="_blank" rel="noopener">Ver la fuente</a>` : ''}</p>
      <ul>${c.items.map(i => `<li><span>${esc(i.que)}</span>${i.ref ? `<a href="${esc(i.ref)}" target="_blank" rel="noopener">Ver en Amazon</a>` : ''}${i.ir ? `<button type="button" class="enlace" data-sec="${esc(i.ir)}">Abrir la lista</button>` : ''}${i.pieza ? `<button type="button" class="enlace" data-ir="${esc(i.pieza)}">Ver la pieza</button>` : ''}</li>`).join('')}</ul></section>`).join('');
    yo(); maleta();
    $('#yo').addEventListener('change', e => { const m = e.target.dataset.mal;
      if (m){ const h = leer('mec_maleta', {}); if (e.target.checked) h[m] = true; else delete h[m]; guardar('mec_maleta', h); maleta(); return; }
      const k = e.target.dataset.yo; if (!k) return;
      const h = leer('mec_yo', {}); if (e.target.checked) h[k] = new Date().toLocaleDateString('es-CO'); else delete h[k];
      guardar('mec_yo', h); yo(); });
    $('#planMec').innerHTML = PL.mecanico.map(m => `<li><b>${esc(m.t)}</b><span>${esc(m.por)}</span></li>`).join('');
    const texto = PL.decir.join('\n\n');
    $('#planDecir').textContent = texto;
    $('#planFuente').textContent = PL.fuente;
    const cp = $('#planCopiar');
    cp.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(texto); cp.textContent = 'Copiado'; }
      catch { const r = document.createRange(); r.selectNodeContents($('#planDecir')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); cp.textContent = 'Seleccionado: Ctrl+C'; }
      setTimeout(() => { cp.textContent = 'Copiar el mensaje'; }, 2500);
    });
    $('#planTabs').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) planTab(b.dataset.p); });

  }

  // ── explicaciones técnicas
  function tecnica(){
    if (!TEC.length){ $('#tecnica').hidden = true; return; }
    $('#tecLista').innerHTML = TEC.map(t => `<details class="tec-i" id="tec-${esc(t.id)}"><summary><b>${esc(t.t)}</b><span>${esc(t.corto)}</span></summary>
      <p>${esc(t.texto)}</p>
      <div class="sino"><div class="si"><h4>Te conviene</h4><ul>${t.si.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="no"><h4>No te conviene</h4><ul>${t.no.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
      <div class="rel"><span class="rel-t">Piezas</span>${t.piezas.map(chip).join('')}</div>
      ${t.fuentes ? `<p class="fuente">Fuentes: ${t.fuentes.map(f => `<a href="${esc(f.u)}" target="_blank" rel="noopener">${esc(f.n)}</a>`).join(' · ')}</p>` : ''}</details>`).join('');
  }

  // ── comprar en Mercado Libre, con Mundimotos y Todo Honda de referencia
  function precios(){
    if (!PR){ $('#precios').hidden = true; return; }
    const otra = (k, c) => `<td class="pt-otra" data-t="${k}"><span class="pt-tienda">${esc(PR.tiendas[k].n)}</span>${c ? `<b class="pt-p2">${peso(c.p)}</b><a href="${esc(c.u)}" target="_blank" rel="noopener">${esc(c.t)}</a>` : '<span class="pt-vacio">No lo tiene en línea</span>'}</td>`;
    const ml = m => `<td class="pt-ml"><span class="pt-tienda">Mercado Libre</span><b class="pt-p">${peso(m.p)}</b>${m.antes ? `<s>${peso(m.antes)}</s>` : ''}
      <a href="${esc(m.u)}" target="_blank" rel="noopener">${esc(m.t)}</a>
      <span class="pt-meta">${[m.vend, m.calif ? m.calif + ' de 5' : '', m.ventas ? m.ventas + ' vendidos' : '', m.envio].filter(Boolean).map(esc).join(' · ')}</span>
      <span class="pt-ref"><b>Referencia:</b> ${esc(m.ref)}</span><span class="pt-cal"><b>Calidad:</b> ${esc(m.calidad)}</span></td>`;
    $('#precPorque').innerHTML = PR.por_que.map(v => `<li>${esc(v)}</li>`).join('');
    $('#precAhorro').innerHTML = PR.ahorro.map(v => `<li>${esc(v)}</li>`).join('');
    const suma = ps => PR.filas.filter(r => ps.includes(r.prio)).reduce((a, r) => a + r.ml.p, 0);
    $('#precTotal').innerHTML = `<b>${peso(suma(['si']))}</b> lo que hay que comprar · <b>${peso(suma(['si', 'util']))}</b> con lo útil, antes de envíos y cupones`;
    $('#precTabla').innerHTML = `<caption>Precios del ${esc(PR.corte)}</caption><thead><tr><th scope="col">Repuesto y por qué</th><th scope="col">Mercado Libre (el que te recomiendo)</th>${['mm', 'th'].map(k => `<th scope="col"><a href="${esc(PR.tiendas[k].u)}" target="_blank" rel="noopener">${esc(PR.tiendas[k].n)}</a><span>${esc(PR.tiendas[k].donde)}</span></th>`).join('')}</tr></thead>
      <tbody>${PR.filas.map(f => `<tr class="prio-${esc(f.prio)}"><th scope="row"><span class="prio">${esc(PR.prios[f.prio])}</span>${esc(f.r)}<span class="pt-por">${esc(f.porque)}</span>${f.alt ? `<a class="pt-alt" href="${esc(f.alt.u)}" target="_blank" rel="noopener">${esc(f.alt.t)} · ${peso(f.alt.p)}</a>` : ''}${f.pieza && vistaDe(f.pieza) ? chip(f.pieza) : ''}</th>
        ${ml(f.ml)}${otra('mm', f.mm)}${otra('th', f.th)}</tr>`).join('')}</tbody>`;
    $('#precComo').textContent = PR.como;
  }

  // ── lista de Amazon (ventana)
  function listaAmazon(){
    const dlg = $('#amz'), btn = $('#amzAbrir');
    let A = null;
    const pintar = () => {
      $('#amzAviso').textContent = A.aviso + (A.criterio ? ' ' + A.criterio : '');
      let grupo = '';
      $('#amzLista').innerHTML = A.items.map(it => {
        const cab = it.grupo !== grupo ? `<h3 class="amz-grupo">${esc(grupo = it.grupo)}</h3>` : '';
        return `${cab}<article class="amz-item"><h4>${esc(it.nombre)}</h4><p class="amz-por">${esc(it.por_que)}</p>
          <ul class="amz-ops">${it.ops.map(o => `<li class="amz-op ${esc(o.estado)}${o.rec ? ' rec' : ''}">
            <span class="amz-est">${o.rec ? 'Recomendada · ' : ''}${esc(A.estados[o.estado])}</span>
            <a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.t)}</a>
            <span class="amz-precio">${o.precio ? esc(o.precio) : 'Precio: ábrelo en Amazon'}</span>
            <span class="amz-specs">${esc(o.specs)}</span>${o.rec ? `<span class="amz-rec">${esc(o.rec)}</span>` : ''}${o.nota ? `<span class="amz-nota">${esc(o.nota)}</span>` : ''}</li>`).join('')}</ul>
          <details class="amz-revisa"><summary>Antes de pagar, revisa</summary><ul>${it.revisa.map(r => `<li>${esc(r)}</li>`).join('')}</ul></details></article>`;
      }).join('') + `<p class="amz-corte">Fichas de Amazon vistas por buscador el ${esc(A.corte)}. Los precios cambian.</p>`;
    };
    btn.addEventListener('click', async () => {
      if (!A){
        A = await fetch('data/mecanica/amazon.json').then(r => r.ok ? r.json() : null).catch(() => null);
        if (!A){ $('#amzLista').textContent = 'No se pudo cargar la lista. Revisa la conexión y vuelve a abrirla.'; dlg.showModal(); return; }
        pintar();
      }
      dlg.showModal();
    });
    $('#amzCerrar').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  async function iniciar(){
    const json = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
    try {
      const txt = await Promise.all(VISTAS.map(v => fetch(`data/mecanica/xr-${v}.svg`).then(r => { if (!r.ok) throw new Error('dibujo ' + v + ' ' + r.status); return r.text(); })));
      D = await fetch('data/mecanica/piezas.json').then(r => { if (!r.ok) throw new Error('piezas ' + r.status); return r.json(); });
      [C, PL, TEC, PR] = await Promise.all([json('data/mecanica/compras.json'), json('data/mecanica/plan.json'), json('data/mecanica/tecnica.json'), json('data/mecanica/precios.json')]);
      TEC = TEC || [];
      VISTAS.forEach((v, i) => { SVG[v] = txt[i]; EN[v] = new Set([...txt[i].matchAll(/data-pieza="([\w-]+)"/g)].map(m => m[1])); });
      mostrar('izquierda');
      cablear(); indice(); compras(); bloques(); plan(); precios(); tecnica(); listaAmazon();
      const h = location.hash.slice(1), d = h && document.getElementById(h);
      if (d && d.tagName === 'DETAILS'){ d.open = true; d.scrollIntoView(); }
    } catch (err){
      $('#lienzo').innerHTML = `<p class="cargando">No se pudo cargar la moto (${esc(err.message)}). Recarga la página.</p>`;
    }
  }
  iniciar();
  return { elegir, soltar, mostrar };
})();
