// 20-MEC · Garaje. Pinta la moto (SVG por piezas), ilumina, hace zoom y abre la ficha de cada pieza.
const MEC = (() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const MOTOR = {
    plateado: ['#f1f3f5', '#b3b9c0', '#6c737b'],
    negro:    ['#5d6066', '#27292d', '#0a0a0b'],
  };
  let D = null, C = null, svg = null, vbBase = null, anim = 0, elegida = null, rayosAntes = null;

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
      const compra = comprasDe(id);
      if (compra.length){
        h += `<h3>Dónde comprar</h3><ul class="comprar">${compra.map(it => {
          const b = it.ops[0];
          return `<li><b>${esc(it.nombre)}</b>${b ? ` · ${esc(b.nivel)}: <a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.precio)} en ${esc(b.tienda)}</a>` : ''}</li>`;
        }).join('')}</ul><button type="button" class="ir-comprar" data-comprar="${esc(id)}">Ver todas las opciones</button>`;
      }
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
      const c = e.target.closest('[data-comprar]'); if (c){ irComprar(c.dataset.comprar); return; }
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
        <span class="donde">${esc(o.tienda)} · ${esc(C.corte)}</span>
        <a href="${esc(o.url)}" target="_blank" rel="noopener">Ver y comprar</a>
        ${o.nota ? `<span class="nt">${esc(o.nota)}</span>` : ''}</div>`).join('')
        : '<p class="sin">Sin opción publicada en línea: pídela en un almacén Honda.</p>'}
      ${it.guia ? `<details class="guia" open><summary>${esc(it.guia.titulo)}</summary><ol>${it.guia.pasos.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ol>
        ${it.guia.no_pintar ? `<p class="ojo">${esc(it.guia.no_pintar)}</p>` : ''}<span class="fuente">${esc(it.guia.fuente)} <a href="${esc(it.guia.url)}" target="_blank" rel="noopener">Ver la ficha de Pintuco</a></span></details>` : ''}
      ${it.ojo ? `<p class="ojo">${esc(it.ojo)}</p>` : ''}${video(it.tutorial)}
      ${it.pieza ? `<button type="button" data-ir="${esc(it.pieza)}">Ver la pieza en la moto</button>` : ''}</article>`).join('');
  }

  function mantenimiento(){
    const M = C.mantenimiento, hechas = (() => { try { return JSON.parse(localStorage.getItem('mec_mant')) || {}; } catch { return {}; } })();
    $('#mantNota').textContent = M.nota + ' ' + M.marcas;
    const fila = (t, k) => { const id = k + ':' + t.tarea, f = hechas[id];
      return `<li class="${f ? 'hecha' : ''}" data-id="${esc(id)}"><input type="checkbox" aria-label="Hecho: ${esc(t.tarea)}" ${f ? 'checked' : ''}>
        <b>${esc(t.tarea)}</b><span class="cada">${esc(t.cada)}</span>${t.honda ? `<span class="cada honda">Honda: ${esc(t.honda)}</span>` : ''}
        <p>${esc(t.como)}</p>${t.ojo ? `<p class="ojo">${esc(t.ojo)}</p>` : ''}
        <span class="fuente">${/general|propietario/i.test(t.pag) ? esc(t.pag) : 'Manual de taller Honda, ' + esc(t.pag)}${f ? ' · hecho el ' + esc(f) : ''}</span>
        ${video(t.video)}${t.pieza ? `<button type="button" data-ir="${esc(t.pieza)}">Ver la pieza</button>` : ''}</li>`; };
    $('#mantTu').innerHTML = M.tu.map(t => fila(t, 'tu')).join('');
    $('#mantMec').innerHTML = M.mecanico.map(t => fila(t, 'mec')).join('');
    $('#mant').addEventListener('change', e => {
      const li = e.target.closest('li'); if (!li) return;
      if (e.target.checked) hechas[li.dataset.id] = new Date().toLocaleDateString('es-CO'); else delete hechas[li.dataset.id];
      try { localStorage.setItem('mec_mant', JSON.stringify(hechas)); } catch {}
      mantenimiento();
    }, { once: true });
  }

  function notaMecanico(){
    const dlg = $('#mec'), abrir = $('#mecAbrir'), copiar = $('#mecCopiar');
    if (!dlg || !abrir) return;
    let texto = '';
    abrir.addEventListener('click', async () => {
      if (!texto) {
        const N = await fetch('data/mecanica/mecanico.json').then(r => r.ok ? r.json() : null).catch(() => null);
        if (!N) { $('#mecTexto').textContent = 'No se pudo cargar la nota. Revisa la conexión y vuelve a abrirla.'; dlg.showModal(); return; }
        texto = N.texto.join('\n');
        $('#mecTexto').textContent = texto;
        $('#mecFuente').textContent = N.fuente;
      }
      dlg.showModal();
    });
    copiar.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(texto); copiar.textContent = 'Copiada'; }
      catch { const r = document.createRange(); r.selectNodeContents($('#mecTexto')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); copiar.textContent = 'Seleccionada: Ctrl+C'; }
      setTimeout(() => { copiar.textContent = 'Copiar la nota'; }, 2500);
    });
    $('#mecCerrar').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  function listaAmazon(){
    const dlg = $('#amz'), abrir = $('#amzAbrir');
    if (!dlg || !abrir) return;
    let D = null;
    const pintar = () => {
      $('#amzAviso').textContent = D.aviso + (D.criterio ? ' ' + D.criterio : '');
      let grupo = '';
      $('#amzLista').innerHTML = D.items.map(it => {
        const cab = it.grupo !== grupo ? `<h3 class="amz-grupo">${esc(grupo = it.grupo)}</h3>` : '';
        return `${cab}<article class="amz-item"><h4>${esc(it.nombre)}</h4><p class="amz-por">${esc(it.por_que)}</p>
          <ul class="amz-ops">${it.ops.map(o => `<li class="amz-op ${esc(o.estado)}${o.rec ? ' rec' : ''}">
            <span class="amz-est">${o.rec ? 'Recomendada · ' : ''}${esc(D.estados[o.estado])}</span>
            <a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.t)}</a>
            <span class="amz-precio">${o.precio ? esc(o.precio) : 'Precio: ábrelo en Amazon'}</span>
            <span class="amz-specs">${esc(o.specs)}</span>${o.rec ? `<span class="amz-rec">${esc(o.rec)}</span>` : ''}${o.nota ? `<span class="amz-nota">${esc(o.nota)}</span>` : ''}</li>`).join('')}</ul>
          <details class="amz-revisa"><summary>Antes de pagar, revisa</summary><ul>${it.revisa.map(r => `<li>${esc(r)}</li>`).join('')}</ul></details></article>`;
      }).join('') + `<p class="amz-corte">Fichas de Amazon vistas por buscador el ${esc(D.corte)}. Los precios cambian.</p>`;
    };
    abrir.addEventListener('click', async () => {
      if (!D) {
        D = await fetch('data/mecanica/amazon.json').then(r => r.ok ? r.json() : null).catch(() => null);
        if (!D) { $('#amzLista').textContent = 'No se pudo cargar la lista. Revisa la conexión y vuelve a abrirla.'; dlg.showModal(); return; }
        pintar();
      }
      dlg.showModal();
    });
    $('#amzCerrar').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  function irComprar(pieza){
    const g = C.grupos.find(x => x.items.some(it => it.pieza === pieza));
    if (!g) return; tienda(g.id);
    const art = [...$('#compLista').children].find(a => a.querySelector(`[data-ir="${CSS.escape(pieza)}"]`));
    (art || $('#comprar')).scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  function compras(){
    if (!C){ $('#comprar').hidden = true; $('#mant').hidden = true; return; }
    $('#compFuente').textContent = C.fuente;
    $('#compAlmacen').innerHTML = (C.almacen || []).map(x => `<li>${esc(x)}</li>`).join('');
    $('#compFiltros').innerHTML = C.grupos.map(g => `<button type="button" role="tab" data-g="${esc(g.id)}">${esc(g.nombre)}</button>`).join('');
    $('#compFiltros').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) tienda(b.dataset.g); });
    tienda(C.grupos[0].id);
    mantenimiento();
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
    $('#necesita').innerHTML = D.necesita.map(n => { const k = comprasDe(n.pieza).reduce((a, it) => a + it.ops.length, 0);
      return `<li><b>${esc(n.que)}</b><span>${esc(n.por_que)}</span><em>${k ? k + ' opciones de compra' : 'Sin opción en línea todavía'}</em>
      <button type="button" data-ir="${esc(n.pieza)}">Ver la pieza</button>${k ? ` · <button type="button" data-comprar="${esc(n.pieza)}">Ver opciones</button>` : ''}</li>`; }).join('');
    $('#original').innerHTML = D.tu_moto.original.map(x => `<li>${esc(x)}</li>`).join('');
    $('#cambiado').innerHTML = D.tu_moto.cambiado.map(x => `<li>${esc(x)}</li>`).join('');
    $('#tuFuente').textContent = D.tu_moto.fuente;
    document.querySelectorAll('.bloque').forEach(b => b.addEventListener('click', e => {
      const c = e.target.closest('[data-comprar]'); if (c){ irComprar(c.dataset.comprar); return; }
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
      C = await fetch('data/mecanica/compras.json').then(r => r.ok ? r.json() : null).catch(() => null);
      $('#lienzo').innerHTML = txt;
      svg = $('#lienzo svg');
      vbBase = svg.getAttribute('viewBox').split(' ').map(Number);
      svg.querySelectorAll('.pieza').forEach(g => g.setAttribute('aria-label', (D.piezas[g.dataset.pieza] || {}).nombre || g.dataset.pieza));
      cablear(); indice(); compras(); bloques(); listaAmazon(); notaMecanico();
    } catch (err){
      $('#lienzo').innerHTML = `<p class="cargando">No se pudo cargar la moto (${esc(err.message)}). Recarga la página.</p>`;
    }
  }
  iniciar();
  return { elegir, soltar, motor, rayos };
})();
