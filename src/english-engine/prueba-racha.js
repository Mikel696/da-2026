/* Prueba de la racha y de las fechas de Práctica (4-dic-2026). No entra en el build.
   Se pega en la consola del navegador sobre el HTML construido, con el PC en hora
   de Colombia (America/Bogota). Simula la hora, responde «Ya la sé» a tarjetas y
   al final deja eng_streak, eng_srs y eng_tab como estaban. Nada suena.
   NUNCA con la sesión de la nube iniciada (producción): mientras corre, la nube
   recibiría los valores de prueba, y la restauración final no le llega; la mezcla
   de la racha guardaría días falsos. Por eso se niega a correr si hay sesión.
   Tiene que devolver verde: true. Con la fecha UTC de antes, B salía ['2026-12-05', 1]
   (racha rota a las 8:30 p. m.) y la tarjeta vencía el 7-dic en vez del 6-dic. */
(async () => {
  if(typeof SYNC !== 'undefined' && SYNC.user) return 'NO SE CORRE: hay sesión de la nube. Esta prueba es para la vista previa local, sin sesión.';
  try{ speechSynthesis.cancel(); speechSynthesis.speak = () => {}; }catch(e){}
  APP.TTS.say = () => {};
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const guarda = ['eng_streak', 'eng_srs', 'eng_tab'].map(k => [k, localStorage.getItem(k)]);
  const R = window.Date; let fijo = 0;
  class FD extends R { constructor(...a){ if(a.length) super(...a); else super(fijo); } static now(){ return fijo; } }
  const hora = (d, h, m = 0) => new R(2026, 11, d, h, m).getTime();       // hora LOCAL del PC
  const racha = () => JSON.parse(localStorage.getItem('eng_streak') || 'null');
  async function repasa(){            // «Ya la sé» a una tarjeta → Streak.ping() y su fecha de repaso
    APP.SRS.preparar('words', 'en2es'); APP.go('pr'); await sleep(60);
    document.getElementById('prFlip').click(); await sleep(30);
    document.querySelector('#prStage [data-g="2"]').click(); await sleep(40);
    const db = JSON.parse(localStorage.getItem('eng_srs') || '{}');
    return Object.values(db).find(x => x.ts === fijo);
  }
  const pon = s => { localStorage.setItem('eng_streak', JSON.stringify(s)); APP.refreshAll(); };
  const r = { zona: Intl.DateTimeFormat().resolvedOptions().timeZone };
  try {
    window.Date = FD;
    // A · de día, el día siguiente: +1
    fijo = hora(4, 10); pon({ last:'2026-12-03', days:5, log:{ '2026-12-03':2 } });
    await repasa(); r.A = racha();
    // B · 8:30 p. m. del día siguiente: la racha sigue; caja 2 = 2 días → vence el 6-dic
    fijo = hora(4, 20, 30); pon({ last:'2026-12-03', days:5, log:{ '2026-12-03':2 } });
    const t = await repasa(); r.B = racha(); r.B_vence = t && t.due;
    // C · la noche del cambio: una fecha UTC de esa noche va un día adelante; no rompe ni deja de sumar
    fijo = hora(4, 21); pon({ last:'2026-12-05', days:7, log:{ '2026-12-04':1, '2026-12-05':2 } });
    await repasa(); r.C_esaNoche = racha();
    fijo = hora(5, 10); await repasa(); r.C_alDia = racha();
    // D · justo antes y justo después de medianoche
    fijo = hora(4, 23, 59); pon({ last:'2026-12-03', days:2, log:{ '2026-12-03':1 } });
    await repasa(); r.D_antes = racha();
    fijo = hora(5, 0, 1); await repasa(); r.D_despues = racha();
  } finally {
    window.Date = R;
    guarda.forEach(([k, v]) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v));
    APP.refreshAll(); APP.SRS.reload();
  }
  const s = x => x && [x.last, x.days];
  const res = { A: s(r.A), B: s(r.B), B_vence: r.B_vence, C_esaNoche: s(r.C_esaNoche), C_alDia: s(r.C_alDia),
                D_antes: s(r.D_antes), D_despues: s(r.D_despues) };
  const espera = { A:['2026-12-04', 6], B:['2026-12-04', 6], B_vence:'2026-12-06', C_esaNoche:['2026-12-04', 7],
                   C_alDia:['2026-12-05', 8], D_antes:['2026-12-04', 3], D_despues:['2026-12-05', 4] };
  const fallan = Object.keys(espera).filter(k => JSON.stringify(res[k]) !== JSON.stringify(espera[k]));
  return { zona: r.zona, verde: !fallan.length, fallan, res };
})()
