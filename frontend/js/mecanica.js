// 20-MEC · Garaje. Pinta la moto (SVG por piezas), ilumina, hace zoom y abre la ficha de cada pieza.
const MEC = (() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const MOTOR = {
    plateado: ['#f1f3f5', '#b3b9c0', '#6c737b'],
    negro:    ['#5d6066', '#27292d', '#0a0a0b'],
  };
  let D = null, svg = null, vbBase = null, anim = 0, elegida = null, rayosAntes = null;

  function motor(color){
    const c = MOTOR[color] || MOTOR.plateado, r = document.documentElement.style;
    r.setProperty('--m1', c[0]); r.setProperty('--m2', c[1]); r.setProperty('--m3', c[2]);
    document.querySelectorAll('[data-motor]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.motor === color)));
    try { localStorage.setItem('mec_motor', color); } catch {}
  }

  const grupos = id => [...svg.querySelectorAll(`.pieza[data-pieza="${id}"]`)];
  function caja(id){
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    grupos(id).forEach(g => { const b = g.getBBox(); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); });
    const pad = Math.max(60, (x1 - x0) * .25, (y1 - y0) * .25);
    let w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2;
    const r = vbBase[2] / vbBase[3];                       // conserva la proporción del lienzo
    if (w / h > r) h = w / r; else w = h * r;
    if (w < vbBase[2] * .55){ w = vbBase[2] * .55; h = w / r; }   // zoom moderado: la pieza sin perder la moto
    w = Math.min(w, vbBase[2]); h = Math.min(h, vbBase[3]);
    return [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h];
  }
  function irA(dest){
    const ini = svg.getAttribute('viewBox').split(' ').map(Number);
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    cancelAnimationFrame(anim);
    if (quieto){ svg.setAttribute('viewBox', dest.join(' ')); return; }
    const t0 = performance.now(), dur = 520, ease = t => 1 - Math.pow(1 - t, 3);
    const paso = now => {
      const t = Math.min(1, (now - t0) / dur), k = ease(t);
      svg.setAttribute('viewBox', ini.map((v, i) => (v + (dest[i] - v) * k).toFixed(1)).join(' '));
      if (t < 1) anim = requestAnimationFrame(paso);
    };
    anim = requestAnimationFrame(paso);
  }

  const fuente = (f, pag) => {
    if (!f) return '';
    const F = D.fuentes[f]; if (!F) return '';
    return `<span class="fuente">Fuente: <a href="${esc(F.url)}" target="_blank" rel="noopener">${esc(F.nombre)}</a>${pag ? ', ' + esc(pag) : ''}</span>`;
  };
  const item = x => `<li>${esc(x.t)}${x.general ? '<span class="general">explicación general</span>' : ''}${fuente(x.fuente, x.pag)}</li>`;
  const lista = (arr, vacio) => arr && arr.length ? `<ul>${arr.map(item).join('')}</ul>` : `<p class="vacio">${vacio}</p>`;

  function ficha(id){
    const p = D.piezas[id]; if (!p) return;
    const sist = D.sistemas[p.sistema] || '';
    let h = `<h2>${esc(p.nombre)}</h2><span class="sist">${esc(sist)}</span>`;
    if (!p.que){
      h += `<p class="que vacio">La ficha de esta pieza está en camino.</p>`;
    } else {
      h += `<p class="que">${esc(p.que)}</p>`;
      if (p.analogia) h += `<p class="analogia"><b>Piénsalo así.</b> ${esc(p.analogia)}</p>`;
      if (p.seguridad) h += `<p class="seguridad">${esc(p.seguridad)}</p>`;
      if (p.sirve) h += `<h3>Para qué sirve</h3><p>${esc(p.sirve)}</p>`;
      if (p.en_tu_moto) h += `<div class="tuya"><h3>En tu moto</h3><p>${esc(p.en_tu_moto)}</p></div>`;
      h += `<h3>Cómo se ve cuando falla</h3>${lista(p.falla, 'Sin datos todavía.')}`;
      h += `<div class="pestanas" role="tablist">
        <button role="tab" aria-selected="true" data-tab="arreglar">Arreglar</button>
        <button role="tab" aria-selected="false" data-tab="mejorar">Mejorar</button>
        <button role="tab" aria-selected="false" data-tab="modificar">Modificar</button></div>`;
      ['arreglar', 'mejorar', 'modificar'].forEach((k, i) => {
        h += `<div class="panel" data-panel="${k}" ${i ? 'hidden' : ''}>${lista(p[k], p.pendiente || 'Nada que agregar por ahora.')}</div>`;
      });
      if (p.fabrica && p.fabrica.length){
        h += `<h3>Datos de fábrica</h3><p class="fuente">${esc(D.nota_fabrica || '')}</p><table class="fabrica"><tbody>${p.fabrica.map(f =>
          `<tr><th>${esc(f.dato)}</th><td>${f.valor == null ? '<span class="vacio">Sin fuente todavía</span>' : esc(f.valor) + fuente(f.fuente, f.pag)}</td></tr>`).join('')}</tbody></table>`;
      }
    }
    $('#fichaCuerpo').innerHTML = h;
    $('#ficha').hidden = false;
    $('.taller').classList.add('con-ficha');
    $('#ficha').scrollTop = 0;
  }

  function rayos(on){
    svg.classList.toggle('rayos', on);
    $('#rayos').setAttribute('aria-pressed', String(on));
    svg.querySelectorAll('.oculta').forEach(g => g.setAttribute('tabindex', on ? '0' : '-1'));
  }
  function elegir(id){
    if (rayosAntes === null) rayosAntes = svg.classList.contains('rayos');
    if (D.piezas[id] && D.piezas[id].oculta) rayos(true);
    elegida = id;
    svg.classList.add('foco');
    svg.querySelectorAll('.pieza').forEach(g => g.classList.toggle('elegida', g.dataset.pieza === id));
    ficha(id);
    requestAnimationFrame(() => irA(caja(id)));
    $('#cinta').hidden = true;
    if (matchMedia('(max-width: 820px)').matches) $('#escenario').scrollIntoView({block: 'start'});   // en el celular la ficha tapa la mitad de abajo
  }
  function soltar(){
    elegida = null;
    svg.classList.remove('foco');
    svg.querySelectorAll('.pieza.elegida').forEach(g => g.classList.remove('elegida'));
    $('#ficha').hidden = true;
    $('.taller').classList.remove('con-ficha');
    irA(vbBase);
    if (rayosAntes !== null){ rayos(rayosAntes); rayosAntes = null; }   // vuelve como estaba antes de abrir fichas
  }

  function luz(id, on){ grupos(id).forEach(g => g.classList.toggle('luz', on)); }
  function cablear(){
    const cinta = $('#cinta');
    svg.addEventListener('pointerover', e => {
      const g = e.target.closest('.pieza'); if (!g) return;
      luz(g.dataset.pieza, true);
      if (!elegida){ cinta.textContent = (D.piezas[g.dataset.pieza] || {}).nombre || ''; cinta.hidden = false; }
    });
    svg.addEventListener('pointerout', e => {
      const g = e.target.closest('.pieza'); if (!g) return;
      if (!g.contains(e.relatedTarget)) luz(g.dataset.pieza, false);
      cinta.hidden = true;
    });
    svg.addEventListener('pointermove', e => { cinta.style.left = e.clientX + 'px'; cinta.style.top = e.clientY + 'px'; });
    svg.addEventListener('click', e => {
      const g = e.target.closest('.pieza');
      if (g) elegir(g.dataset.pieza); else if (elegida) soltar();
    });
    svg.addEventListener('keydown', e => {
      const g = e.target.closest('.pieza');
      if (g && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); elegir(g.dataset.pieza); }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && elegida) soltar(); });
    $('#cerrar').addEventListener('click', soltar);
    $('#ficha').addEventListener('click', e => {
      const b = e.target.closest('[data-tab]'); if (!b) return;
      $('#ficha').querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
      $('#ficha').querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== b.dataset.tab);
    });
    $('#rayos').addEventListener('click', () => { rayos(!svg.classList.contains('rayos')); if (rayosAntes !== null) rayosAntes = svg.classList.contains('rayos'); });
    document.querySelectorAll('[data-motor]').forEach(b => b.addEventListener('click', () => motor(b.dataset.motor)));
  }

  function indice(){
    const porSist = {};
    const vistas = new Set([...svg.querySelectorAll('.pieza')].map(g => g.dataset.pieza));
    vistas.forEach(id => { const p = D.piezas[id]; if (p) (porSist[p.sistema] ||= []).push(id); });
    $('#indice').innerHTML = Object.keys(D.sistemas).filter(s => porSist[s]).map(s =>
      `<div class="grupo"><h3>${esc(D.sistemas[s])}</h3>${porSist[s].map(id =>
        `<button type="button" data-ir="${esc(id)}" class="${D.piezas[id].que ? 'con' : ''}${D.piezas[id].oculta ? ' esc' : ''}" title="${D.piezas[id].oculta ? 'Escondida: se ve con «Ver lo escondido»' : ''}"><span class="pt"></span>${esc(D.piezas[id].nombre)}</button>`).join('')}</div>`).join('');
    $('#indice').addEventListener('click', e => {
      const b = e.target.closest('[data-ir]'); if (!b) return;
      elegir(b.dataset.ir); $('#escenario').scrollIntoView({behavior: 'smooth', block: 'start'});
    });
  }

  function bloques(){
    const g = D.diagnostico, hechas = (() => { try { return JSON.parse(localStorage.getItem('mec_diag')) || {}; } catch { return {}; } })();
    $('#sintoma').textContent = g.sintoma;
    $('#comprobado').innerHTML = g.comprobado.map(x => `<li>${esc(x)}</li>`).join('');
    $('#pistaDiag').innerHTML = esc(g.pista) + fuente(g.pista_fuente, g.pista_pag);
    $('#pruebas').innerHTML = g.pruebas.map(t => `<li class="${hechas[t.id] ? 'hecha' : ''}" data-id="${esc(t.id)}">
      <span class="pt-t">${esc(t.t)}</span><span class="pt-p">${esc(t.por)}</span>
      <span class="pt-a"><span class="costo">${esc(t.costo)}</span>${fuente(t.fuente, t.pag)}
        <button type="button" data-ir="${esc(t.pieza)}">Ver la pieza</button>
        <label><input type="checkbox" ${hechas[t.id] ? 'checked' : ''}> Ya la hice</label></span></li>`).join('');
    $('#pruebas').addEventListener('change', e => {
      const li = e.target.closest('li'); if (!li) return;
      hechas[li.dataset.id] = e.target.checked; if (!e.target.checked) delete hechas[li.dataset.id];
      li.classList.toggle('hecha', e.target.checked);
      try { localStorage.setItem('mec_diag', JSON.stringify(hechas)); } catch {}
    });
    $('#necesita').innerHTML = D.necesita.map(n => `<li><b>${esc(n.que)}</b><span>${esc(n.por_que)}</span><em>Por investigar</em>
      <button type="button" data-ir="${esc(n.pieza)}">Ver la pieza</button></li>`).join('');
    $('#original').innerHTML = D.tu_moto.original.map(x => `<li>${esc(x)}</li>`).join('');
    $('#cambiado').innerHTML = D.tu_moto.cambiado.map(x => `<li>${esc(x)}</li>`).join('');
    $('#tuFuente').textContent = D.tu_moto.fuente;
    document.querySelectorAll('.bloque').forEach(b => b.addEventListener('click', e => {
      const x = e.target.closest('[data-ir]'); if (!x) return;
      elegir(x.dataset.ir); $('#escenario').scrollIntoView({behavior: 'smooth', block: 'start'});
    }));
  }

  async function iniciar(){
    try { motor(localStorage.getItem('mec_motor') || 'plateado'); } catch { motor('plateado'); }
    try {
      const [txt, datos] = await Promise.all([
        fetch('data/mecanica/xr-izquierda.svg').then(r => { if (!r.ok) throw new Error('svg ' + r.status); return r.text(); }),
        fetch('data/mecanica/piezas.json').then(r => { if (!r.ok) throw new Error('json ' + r.status); return r.json(); }),
      ]);
      D = datos;
      $('#lienzo').innerHTML = txt;
      svg = $('#lienzo svg');
      vbBase = svg.getAttribute('viewBox').split(' ').map(Number);
      svg.querySelectorAll('.pieza').forEach(g => g.setAttribute('aria-label', (D.piezas[g.dataset.pieza] || {}).nombre || g.dataset.pieza));
      cablear(); indice(); bloques();
    } catch (err){
      $('#lienzo').innerHTML = `<p class="cargando">No se pudo cargar la moto (${esc(err.message)}). Recarga la página.</p>`;
    }
  }
  iniciar();
  return { elegir, soltar, motor, rayos };
})();
