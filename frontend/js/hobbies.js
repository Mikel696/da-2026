/* 21-HOB · Hobbies · Mi PC. Solo consulta: lee data/hobbies/pc.json, no guarda nada. */
const HOB = (() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const MES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const fecha = v => { const p = String(v || '').split('-'); return p.length === 3 ? (+p[2])+'-'+MES[p[1]-1]+'-'+p[0] : p.length === 2 ? MES[p[1]-1]+'-'+p[0] : v; };
  const pesos = n => n == null ? '' : '$'+Math.round(n).toLocaleString('es-CO');
  let D = null, modo = 'hoy', sel = null;

  // ── Fuentes: cada dato lleva su enlace corto; el título completo y la fecha van en el title ──
  // Varias fuentes del mismo sitio van en una sola etiqueta: «Steam: RDR2, DOOM, …», cada nombre con su enlace.
  const sitio = f => f.t.split(/ · |: | \(|, /)[0];
  function enlace(f, txt, clase){
    const tit = esc(f.t+' · visto '+fecha(f.v)+(f.nota ? ' · '+f.nota : ''));
    return f.u ? '<a'+(clase ? ' class="'+clase+'"' : '')+' href="'+esc(f.u)+'" target="_blank" rel="noopener" title="'+tit+'">'+esc(txt)+'</a>'
               : '<span'+(clase ? ' class="'+clase+'"' : '')+' title="'+tit+'">'+esc(txt)+'</span>';
  }
  function fte(id){
    const f = D.fuentes[id]; if (!f) return '';
    return enlace(f, sitio(f)+(f.c ? ': '+f.c : ''), 'fte');
  }
  function ftes(ids){
    const fs = [...new Set((ids || []).filter(Boolean))].map(id => D.fuentes[id]).filter(Boolean);
    if (!fs.length) return '';
    const grupos = new Map();
    fs.forEach(f => { const s = sitio(f); grupos.set(s, (grupos.get(s) || []).concat(f)); });
    return '<span class="ftes">'+[...grupos].map(([s, g]) => g.length > 1 && g.every(f => f.c)
      ? '<span class="fte grupo">'+esc(s)+': '+g.map(f => enlace(f, f.c)).join(', ')+'</span>'
      : g.map(f => enlace(f, s+(f.c ? ': '+f.c : ''), 'fte')).join('')).join('')+'</span>';
  }
  const lista = s => String(s).split(' · ');
  const conIva = o => o.precio == null ? null : o.iva ? o.precio * (1 + D.iva_china.valor) : o.precio;
  const elegida = c => c.opciones.find(o => o.elegida);
  const totalCombo = () => D.combo.reduce((k, c) => k + conIva(elegida(c)), 0);

  // ── El dibujo: 12 px = 1 cm (la regla de abajo es la escala real). Rear del PC a la izquierda. ──
  const R = (x,y,w,h,c,extra) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" class="'+c+'"'+(extra||'')+'/>';
  const T = (x,y,txt,c,extra) => '<text x="'+x+'" y="'+y+'" class="'+(c||'et')+'"'+(extra||'')+'>'+esc(txt)+'</text>';
  const ventilador = (cx,cy,r) => '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" class="aro"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(r*0.28).toFixed(1)+'" class="eje"/>'+
    [0,72,144,216,288].map(a => '<path class="aspa" d="M'+cx+' '+cy+' q '+(r*0.55)+' '+(-r*0.2)+' '+(r*0.82)+' '+(r*0.18)+'" transform="rotate('+a+' '+cx+' '+cy+')"/>').join('');
  const aletas = (x,y,w,h,n) => Array.from({length:n}, (_,i) => '<line x1="'+(x+((i+1)*w/(n+1))).toFixed(1)+'" y1="'+y+'" x2="'+(x+((i+1)*w/(n+1))).toFixed(1)+'" y2="'+(y+h)+'" class="aleta"/>').join('');
  const sticker = (x,y) => '<circle cx="'+x+'" cy="'+y+'" r="8" class="sticker"/>';

  const PIEZAS = {
    caja: {hoy: R(20,20,480,520,'caja-borde')+T(488,36,'Thermaltake Micro-ATX','et caja-et',' text-anchor="end"')+sticker(492,48)},
    placa: {
      hoy: R(44,40,226,271,'pcb pcb-asrock')+R(44,52,20,140,'io')+R(118,78,60,60,'socket')+R(262,150,8,60,'conector')+R(60,44,24,8,'conector')+
           R(222,56,9,160,'ranura')+R(236,56,9,160,'ranura')+R(96,192,96,14,'ranura')+R(60,226,170,6,'ranura')+R(60,296,40,5,'ranura')+R(212,288,22,16,'chip')+
           T(52,306,'ASRock H410M-HDV/M.2','et en-pcb')+sticker(262,48)+
           '<g class="cota"><line x1="278" y1="40" x2="278" y2="311"/>'+T(284,180,'22,6 cm','et cota-t',' transform="rotate(90 284 180)"')+'</g>',
      nuevo: R(44,40,293,293,'pcb pcb-asus')+R(44,52,20,140,'io')+R(118,78,60,60,'socket')+R(328,150,8,60,'conector')+R(60,44,24,8,'conector')+
           [262,274,286,298].map(x => R(x,56,9,160,'ranura')).join('')+R(96,200,96,16,'ranura')+R(60,316,96,12,'ranura')+R(60,242,170,6,'ranura')+R(240,312,22,16,'chip')+
           T(166,326,'ASUS PRIME B550M-K','et en-pcb')+sticker(329,48)+
           '<g class="cota"><line x1="345" y1="40" x2="345" y2="333"/>'+T(351,190,'24,4 cm','et cota-t',' transform="rotate(90 351 190)"')+'</g>'
    },
    disipador: {
      hoy: '<g class="ventilado">'+ventilador(148,108,40)+'</g>'+sticker(184,72),
      nuevo: R(78,66,120,85,'aletas')+aletas(78,66,120,85,16)+R(198,62,28,93,'ventilador-lado')+'<line x1="212" y1="66" x2="212" y2="151" class="aleta"/>'+sticker(226,60)
    },
    cpu: {
      hoy: R(130,90,36,36,'chip-cpu')+T(148,140,'i3-10100','et chico',' text-anchor="middle"')+sticker(166,90),
      nuevo: R(130,90,36,36,'chip-cpu')+T(148,163,'Ryzen 7 5700X','et chico',' text-anchor="middle"')+sticker(166,90)
    },
    ram: {
      hoy: R(221,58,11,156,'modulo')+R(235,58,11,156,'modulo')+T(258,136,'2 × 8 GB','et chico',' transform="rotate(90 258 136)"')+sticker(246,62),
      nuevo: R(273,58,11,156,'modulo')+R(297,58,11,156,'modulo')+T(319,136,'2 × 8 GB','et chico',' transform="rotate(90 319 136)"')+sticker(308,62)
    },
    nvme: {
      hoy: R(98,194,92,10,'m2')+T(144,187,'C: 250 GB','et chico',' text-anchor="middle"')+sticker(192,194),
      nuevo: R(62,318,92,10,'m2')+sticker(156,318)
    },
    ssd2: {nuevo: R(98,201,92,14,'m2-disipado')+aletas(98,201,92,14,10)+T(144,195,'Nuevo: 2 TB','et chico',' text-anchor="middle"')+sticker(192,201)},
    gpu: {
      hoy: R(24,226,12,62,'bracket')+R(36,230,289,52,'tarjeta')+ventilador(120,256,22)+ventilador(240,256,22)+T(46,276,'RX 580 8 GB','et en-tarjeta')+sticker(318,232),
      nuevo: R(24,242,12,68,'bracket')+R(36,246,242,59,'tarjeta tarjeta-nueva')+ventilador(110,275,25)+ventilador(206,275,25)+T(46,300,'RX 9060 XT 16 GB','et en-tarjeta')+sticker(272,248)
    },
    ssd: {hoy: R(372,350,120,52,'disco-ssd')+T(380,372,'Kingston A400','et')+T(380,390,'960 GB','et chico')+sticker(486,354)},
    hdd: {hoy: R(316,410,176,118,'disco-hdd')+'<circle cx="374" cy="468" r="34" class="plato"/>'+T(420,450,'WD 1 TB','et')+T(420,468,'de 2008','et chico')+sticker(486,416)},
    fuente: {hoy: R(28,428,180,103,'fuente')+ventilador(84,480,34)+T(128,470,'EVGA 600 W','et')+T(128,488,'80 Plus','et chico')+sticker(202,434)},
    mon1: {hoy: R(24,594,160,92,'pantalla')+R(98,686,12,10,'pie')+T(34,618,'LHC 144 Hz','et')+T(34,638,'en uso: 59 Hz','et alerta-t')+sticker(176,600)},
    mon2: {hoy: R(200,602,140,82,'pantalla')+R(264,684,12,12,'pie')+T(210,626,'HKC 60 Hz','et')+sticker(332,608)},
    tv: {hoy: R(356,584,144,104,'pantalla')+R(420,688,16,8,'pie')+T(366,608,'TV LG 65"','et')+T(366,628,'NanoCell de 2023','et chico')+sticker(492,590)}
  };
  const CABLES = {
    hoy: '<path class="cable" d="M190 428 C 230 400, 300 330, 268 205"/><path class="cable" d="M40 428 L 40 70 Q 40 48 72 48"/><path class="cable" d="M200 470 C 300 470, 330 330, 325 282"/>',
    nuevo: '<path class="cable" d="M190 428 C 260 400, 370 330, 334 205"/><path class="cable" d="M40 428 L 40 70 Q 40 48 72 48"/><path class="cable" d="M200 470 C 290 470, 300 360, 278 305"/>'
  };
  function regla(){
    let s = '<g class="regla" aria-hidden="true"><line x1="20" y1="552" x2="500" y2="552"/>';
    for (let cm = 0; cm <= 40; cm++) { const x = 20 + cm*12, largo = cm % 5 === 0 ? 10 : 5; s += '<line x1="'+x+'" y1="552" x2="'+x+'" y2="'+(552+largo)+'"/>'; if (cm % 10 === 0) s += '<text x="'+x+'" y="572" text-anchor="middle">'+cm+'</text>'; }
    return s + '<text x="506" y="572">cm</text></g><text x="20" y="582" class="nota-dib">Las pantallas no van a escala. La caja es de referencia: falta el modelo exacto de tu Thermaltake.</text>';
  }

  function svg(){
    const orden = ['caja','placa','ram','nvme','ssd2','gpu','disipador','cpu','ssd','hdd','fuente','mon1','mon2','tv'];
    const nombre = id => { const p = D.piezas.find(x => x.id === id); const c = D.combo.find(x => x.id === id); return modo === 'combo' && c && PIEZAS[id].nuevo ? c.que+': '+c.modelo : p ? p.nombre+': '+p.modelo : id; };
    const grupos = orden.map(id => {
      const g = PIEZAS[id], arte = modo === 'combo' ? (g.nuevo || g.hoy) : g.hoy;
      if (!arte) return '';
      const p = D.piezas.find(x => x.id === id);
      const marca = modo === 'combo' ? (g.nuevo && g.hoy && p && p.estado === 'cambiar' || id === 'ssd2' ? 'nuevo' : p && p.estado === 'revisar' ? 'revisar' : 'queda') : (p ? p.estado : 'conservar');
      return '<g class="pieza'+(sel === id ? ' elegida' : '')+'" data-id="'+id+'" data-marca="'+marca+'" tabindex="0" role="button" aria-label="'+esc(nombre(id))+'">'+arte+'</g>';
    }).join('');
    return '<svg class="pc '+modo+(sel ? ' foco' : '')+'" viewBox="0 0 520 720" role="img" aria-label="Tu PC visto de lado, con la tapa quitada">'+
      '<title>'+(modo === 'combo' ? 'Tu PC con el combo recomendado' : 'Tu PC hoy')+'</title>'+regla()+CABLES[modo === 'combo' ? 'nuevo' : 'hoy']+grupos+'</svg>';
  }

  const ETQ = {cambiar:'Cambiar', revisar:'Revisar', conservar:'Se queda', nuevo:'Nuevo', queda:'Se queda'};
  function leyenda(){
    const k = modo === 'combo' ? ['nuevo','revisar','queda'] : ['cambiar','revisar','conservar'];
    const n = m => modo === 'combo' ? [...$('lienzo').querySelectorAll('.pieza[data-marca="'+m+'"]')].length : D.piezas.filter(p => p.estado === m).length;
    $('leyenda').innerHTML = k.map(m => '<li data-marca="'+m+'"><i aria-hidden="true"></i>'+ETQ[m]+' <b>'+n(m)+'</b></li>').join('');
  }

  // ── Ficha de la pieza elegida ──
  function opcionesHtml(ops){
    return '<ul class="opciones">'+ops.map(o => '<li class="'+(o.elegida ? 'elegida' : '')+(o.riesgo ? ' riesgo' : '')+'">'+
      '<span class="op-donde">'+(o.u ? '<a href="'+esc(o.u)+'" target="_blank" rel="noopener">'+esc(o.donde)+'</a>' : esc(o.donde))+(o.elegida ? ' <em>la elegida</em>' : '')+'</span>'+
      '<span class="op-precio">'+(o.precio == null ? '<span class="vacio">sin precio</span>' : pesos(o.precio)+(o.iva ? '<small>+ IVA 19 % ≈ '+pesos(conIva(o))+'</small>' : ''))+'</span>'+
      '<span class="op-nota">'+esc(o.nota || '')+(o.f ? ' '+fte(o.f) : '')+'</span></li>').join('')+'</ul>';
  }
  function ficha(){
    const el = $('ficha');
    if (!sel) { el.innerHTML = '<p class="ficha-vacia">Toca una pieza del dibujo para ver su ficha.</p>'; return; }
    const p = D.piezas.find(x => x.id === sel), c = D.combo.find(x => x.id === sel);
    if (modo === 'combo' && c) {
      const o = elegida(c);
      el.innerHTML = '<p class="ficha-estado" data-marca="nuevo">Nuevo: '+esc(c.que).toLowerCase()+'</p><h2>'+esc(c.modelo)+'</h2>'+
        '<p>'+esc(c.por_que)+' '+ftes(c.specs_f)+'</p><ul class="specs">'+lista(c.specs).map(s => '<li>'+esc(s)+'</li>').join('')+'</ul>'+
        '<p class="precio-grande">'+pesos(conIva(o))+' <span>en '+esc(o.donde)+', '+fecha(D.corte)+'</span></p>'+opcionesHtml(c.opciones);
      return;
    }
    if (!p) return;
    const reemplazo = c ? '<div class="reemplazo"><p>Lo reemplaza: <b>'+esc(c.modelo)+'</b>, '+pesos(conIva(elegida(c)))+' en '+esc(elegida(c).donde)+'.</p><button type="button" data-ver-combo>Ver con el combo</button></div>' : '';
    el.innerHTML = '<p class="ficha-estado" data-marca="'+p.estado+'">'+ETQ[p.estado]+'</p><h2>'+esc(p.nombre)+'</h2><p class="modelo">'+esc(p.modelo)+'</p>'+
      '<p class="analogia">'+esc(p.analogia)+'</p>'+
      (p.datos.length ? '<dl class="datos">'+p.datos.map(d => '<div><dt>'+esc(d[0])+'</dt><dd>'+(d[1] ? esc(d[1])+' '+fte(d[2]) : '<span class="vacio">sin dato: pídelo o míralo tú</span>')+'</dd></div>').join('')+'</dl>' : '')+
      '<p class="veredicto">'+esc(p.veredicto)+' '+ftes(p.fuentes)+'</p>'+reemplazo;
  }

  // ── Las listas desplegables ──
  const sec = (id, titulo, sub, cuerpo, abierta) => '<details class="sec" id="'+id+'"'+(abierta ? ' open' : '')+'><summary><span class="sec-t">'+esc(titulo)+'</span><span class="sec-s">'+esc(sub)+'</span></summary><div class="sec-c">'+cuerpo+'</div></details>';
  const tick = ok => '<span class="tick" data-ok="'+ok+'" aria-label="'+(ok === 1 ? 'sí' : ok === 2 ? 'por revisar' : 'no')+'"></span>';

  function hoja(){
    const r = D.recomendacion, total = totalCombo();
    const sRec = '<h3 class="rec-t">'+esc(r.titulo)+'</h3><p>'+esc(r.resumen)+'</p>'+
      '<p class="total">'+pesos(total)+' <span>las 5 piezas, precios del '+fecha(D.corte)+'; lo de AliExpress, con IVA</span></p>'+
      '<ul class="razones">'+r.razones.map(x => '<li>'+esc(x[0])+' '+ftes(x[1])+'</li>').join('')+'</ul>'+
      '<p class="antes">'+esc(r.antes)+'</p><p class="aviso">'+esc(r.aviso)+'</p>';

    const sHoy = '<table class="tabla"><thead><tr><th scope="col">Pieza</th><th scope="col">Qué tienes</th><th scope="col">Qué hacer</th></tr></thead><tbody>'+
      D.piezas.map(p => '<tr><th scope="row"><button type="button" class="ir" data-ir="'+p.id+'">'+esc(p.nombre)+'</button></th><td>'+esc(p.modelo)+'</td><td><span class="marca" data-marca="'+p.estado+'">'+ETQ[p.estado]+'</span></td></tr>').join('')+'</tbody></table>';

    const sCombo = D.combo.map(c => '<article class="item"><h3><button type="button" class="ir" data-ir="'+c.id+'" data-modo-ir="combo">'+esc(c.que)+': '+esc(c.modelo)+'</button></h3>'+
        '<p>'+esc(c.por_que)+' '+ftes(c.specs_f)+'</p><ul class="specs">'+lista(c.specs).map(s => '<li>'+esc(s)+'</li>').join('')+'</ul>'+opcionesHtml(c.opciones)+'</article>').join('')+
      '<p class="total">'+pesos(total)+' <span>suma de las elegidas</span></p><h3 class="sub">Para más adelante</h3>'+
      D.luego.map(c => '<article class="item"><h3>'+esc(c.que)+'</h3><p><b>'+esc(c.cuando)+'.</b> '+esc(c.por_que)+' '+ftes(c.f)+'</p>'+opcionesHtml(c.opciones)+'</article>').join('');

    const max = Math.max(...D.gpus.map(g => g.rel));
    const sGpu = '<p class="nota">Rendimiento en la escala de TechPowerUp, con tu RX 580 = 100 %. Precios de '+fecha(D.corte)+'. '+ftes(D.gpus_f)+'</p>'+
      '<table class="tabla gpus"><thead><tr><th scope="col">Tarjeta</th><th scope="col">Rinde</th><th scope="col">Precio</th><th scope="col">Pesos por punto</th></tr></thead><tbody>'+
      D.gpus.map(g => '<tr class="'+(g.elegida ? 'elegida' : '')+'"><th scope="row">'+esc(g.n)+(g.nota ? '<small>'+esc(g.nota)+'</small>' : '')+'</th>'+
        '<td><span class="barra" style="--w:'+(g.rel/max*100).toFixed(0)+'%"><i></i></span>'+g.rel+' %</td>'+
        '<td>'+(g.precio ? (g.u ? '<a href="'+esc(g.u)+'" target="_blank" rel="noopener">'+pesos(g.precio)+'</a>' : pesos(g.precio)) : '<span class="vacio">sin precio</span>')+'</td>'+
        '<td>'+(g.precio ? pesos(g.precio/g.rel) : '')+'</td></tr>').join('')+'</tbody></table>';

    const G = D.gta;
    const sGta = '<p class="grande">'+esc(G.estado)+' '+ftes(G.estado_f)+'</p><p>'+esc(G.rumor)+' '+ftes(G.rumor_f)+'</p><p>'+esc(G.espacio)+' '+ftes(G.espacio_f)+'</p>'+
      '<p><b>'+esc(G.idea)+'</b></p><table class="tabla"><thead><tr><th scope="col"></th><th scope="col">PS5</th><th scope="col">Tu PC hoy</th><th scope="col">Con el combo</th></tr></thead><tbody>'+
      G.comparar.map(f => '<tr><th scope="row">'+esc(f[0])+'</th><td>'+esc(f[1])+'</td><td>'+esc(f[2])+'</td><td>'+esc(f[3])+'</td></tr>').join('')+'</tbody></table><p class="nota">'+ftes(G.comparar_f)+'</p>';

    const sJue = '<p class="nota">'+esc(D.juegos_nota)+'</p><div class="juegos">'+D.juegos.map(g => '<article class="juego"><h3>'+esc(g.j)+' <span>'+g.a+(g.de ? ', '+esc(g.de) : '')+'</span> '+fte(g.f)+'</h3>'+
      '<ul class="pide">'+lista(g.pide).map(s => '<li>'+esc(s)+'</li>').join('')+'</ul>'+
      '<div class="veredictos"><p>'+tick(g.hoy[0])+'<span><b>Hoy:</b> '+esc(g.hoy[1])+'</span></p><p>'+tick(g.combo[0])+'<span><b>Con el combo:</b> '+esc(g.combo[1])+'</span></p></div></article>').join('')+'</div>';

    const sReu = '<ul class="simple">'+D.reutilizar.map(x => '<li><b>'+esc(x[0])+'.</b> '+esc(x[1])+' '+ftes(x[2])+'</li>').join('')+'</ul>';
    const sCom = '<ul class="checks">'+D.compat.map(x => '<li>'+tick(x.ok)+'<div><b>'+esc(x.t)+'</b><p>'+esc(x.txt)+' '+ftes(x.f)+'</p></div></li>').join('')+'</ul>';
    const precioPaso = o => o.precio === 0 ? 'Gratis' : o.ids ? pesos(o.ids.reduce((k, id) => { const c = D.combo.find(x => x.id === id) || D.luego.find(x => x.id === id); const e = c && (c.opciones.find(z => z.elegida) || c.opciones[0]); return k + (e ? conIva(e) : 0); }, 0)) : '';
    const sOrd = '<ol class="pasos">'+D.orden.map(o => '<li><p class="paso-t"><span>'+esc(o.paso)+'</span> '+esc(o.que)+'<b>'+precioPaso(o)+'</b></p><p>'+esc(o.como)+' '+ftes(o.f)+'</p></li>').join('')+'</ol>';

    const sCam = '<div class="caminos">'+D.caminos.map(c => { const falta = c.items.some(i => i[1] == null), s = c.items.reduce((k,i) => k + (i[1] || 0), 0);
      return '<article class="camino'+(c.rec ? ' rec' : '')+'"><h3>'+esc(c.t)+'</h3><ul>'+c.items.map(i => '<li><span>'+esc(i[0])+'</span><span>'+(i[1] == null ? '<span class="vacio">sin precio</span>' : pesos(i[1]))+'</span></li>').join('')+'</ul>'+
        '<p class="total">'+(falta ? 'Más de ' : '')+pesos(s)+'</p><p><b>A favor:</b> '+esc(c.pro)+'</p><p><b>En contra:</b> '+esc(c.contra)+' '+ftes(c.f)+'</p></article>'; }).join('')+'</div>';

    const sTec = D.tecnologia.map(t => '<article class="item"><h3>'+esc(t.t)+'</h3><p>'+esc(t.txt)+' '+ftes(t.f)+'</p></article>').join('');
    const sTie = '<ul class="checks">'+D.tiendas.map(t => '<li>'+tick(t.estado)+'<div><b>'+esc(t.t)+'</b><p>'+esc(t.txt)+' '+(t.f ? fte(t.f) : '')+'</p></div></li>').join('')+'</ul>'+
      '<h3 class="sub">Impuestos al traer del exterior</h3><ul class="simple">'+D.impuestos.map(x => '<li>'+esc(x.txt)+' '+ftes(x.f)+'</li>').join('')+'</ul>';
    const sPen = '<h3 class="sub">Lo que necesito de ti</h3><ul class="simple">'+D.pendiente.tuyo.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul>'+
      '<h3 class="sub">Sin confirmar</h3><ul class="simple">'+D.pendiente.sin_confirmar.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul>';
    const sFue = '<ul class="fuentes">'+Object.values(D.fuentes).map(f => '<li>'+(f.u ? '<a href="'+esc(f.u)+'" target="_blank" rel="noopener">'+esc(f.t)+'</a>' : esc(f.t))+' <span>visto '+fecha(f.v)+'</span>'+(f.nota ? '<small>'+esc(f.nota)+'</small>' : '')+'</li>').join('')+'</ul>';

    const cuenta = D.piezas.reduce((k,p) => (k[p.estado] = (k[p.estado]||0)+1, k), {});
    $('hoja').innerHTML =
      sec('rec','La recomendación','Una sola, con las razones', sRec, true)+
      sec('lhoy','Tu PC hoy', cuenta.cambiar+' para cambiar, '+cuenta.revisar+' para revisar, '+cuenta.conservar+' se quedan', sHoy)+
      sec('lcombo','El combo, pieza por pieza','Por qué, precio en Colombia, AliExpress y Amazon', sCombo)+
      sec('lgpu','Las tarjetas de video comparadas','Cuánto rinde cada una por cada peso', sGpu)+
      sec('lgta','GTA VI en PC','Qué se sabe y qué no', sGta)+
      sec('ljue','Los juegos de referencia','Lo que piden 7 juegos parecidos, hoy y con el combo', sJue)+
      sec('lreu','Qué se reutiliza','Lo que pasa tal cual al PC nuevo', sReu)+
      sec('lcom','Compatibilidades','Zócalo, memoria, ranuras, fuente y tamaño', sCom)+
      sec('lord','Orden de compra','Si no compras todo junto', sOrd)+
      sec('lcam','Los cuatro caminos','Quedarte, AM4, AM5 o tarjeta fuerte', sCam)+
      sec('ltec','La tecnología de hoy','Tarjetas, rayos, escalado, núcleos y memoria', sTec)+
      sec('ltie','Dónde se buscó y los impuestos','Qué tiendas se pudieron leer y qué cobra la DIAN', sTie)+
      sec('lpen','Pendiente','Lo que falta saber', sPen)+
      sec('lfue','Fuentes', Object.keys(D.fuentes).length+' fuentes, cada una con su fecha', sFue);
  }

  // ── Interacción ──
  function pintar(){
    $('lienzo').innerHTML = svg();
    document.querySelectorAll('.modos button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modo === modo)));
    leyenda(); ficha();
  }
  function elegir(id, foco){
    sel = sel === id && !foco ? null : id;
    if (sel && modo === 'hoy' && !D.piezas.find(p => p.id === sel)) sel = null;
    pintar();
    if (foco) { const g = $('lienzo').querySelector('.pieza[data-id="'+id+'"]'); g && g.focus({preventScroll:true}); $('ficha').scrollIntoView({block:'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }
  }
  function eventos(){
    $('lienzo').addEventListener('click', e => { const g = e.target.closest('.pieza'); if (g) elegir(g.dataset.id); });
    $('lienzo').addEventListener('keydown', e => { const g = e.target.closest('.pieza'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); elegir(g.dataset.id, true); } });
    document.querySelector('.modos').addEventListener('click', e => { const b = e.target.closest('button[data-modo]'); if (!b) return; modo = b.dataset.modo; if (modo === 'hoy' && sel === 'ssd2') sel = null; pintar(); });
    $('ficha').addEventListener('click', e => { if (e.target.closest('[data-ver-combo]')) { modo = 'combo'; pintar(); } });
    $('hoja').addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (!b) return; if (b.dataset.modoIr) modo = b.dataset.modoIr; elegir(b.dataset.ir, true); });
  }

  async function iniciar(){
    try {
      const r = await fetch('data/hobbies/pc.json', {cache:'no-cache'});
      if (!r.ok) throw new Error('HTTP '+r.status);
      D = await r.json();
    } catch (e) {
      $('lema').textContent = 'No se pudieron cargar los datos de tu PC. Revisa la conexión y recarga la página.';
      return;
    }
    const n = D.piezas.reduce((k,p) => (k[p.estado] = (k[p.estado]||0)+1, k), {});
    $('lema').textContent = 'Para GTA VI y todo lo que viene: cambia '+(n.cambiar)+' piezas, revisa '+n.revisar+' y conserva '+n.conservar+'. El combo cuesta '+pesos(totalCombo())+'.';
    $('corte').innerHTML = 'Datos y precios del '+fecha(D.corte)+'. Cada número lleva su fuente: pasa el mouse por ella para ver la fecha.';
    eventos(); pintar(); hoja();
  }
  iniciar();
  return {elegir};
})();
