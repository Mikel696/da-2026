/* Prueba del detector de chunks, sin navegador:
     node src/english-engine/prueba-chunks.js
   No entra en el build. Lo que necesita el corrector (ANL, ES) se prueba en el
   navegador con CHUNKS.auditar(); aquí va lo que se puede probar sin él. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '34_chunks.js'), 'utf8');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(src + '\nthis.CHUNKS = CHUNKS;', ctx);
const C = ctx.CHUNKS;

let n = 0, fallos = 0;
const ok = (cond, msg) => { n++; if(!cond){ fallos++; console.log('✗ ' + msg); } };
const ids = t => C.enTexto(t).map(c => c.id);

// Formas de escribir lo mismo
ok(ids("I am thinking of moving").includes('pl03'), 'la forma larga «I am» detecta «I\'m thinking of…»');
ok(ids("I’m thinking of it").includes('pl03'), 'el apóstrofo curvo detecta igual');
ok(ids("I'M THINKING OF IT!").includes('pl03'), 'mayúsculas y signos no importan');
// Lo que NO debe detectar
ok(ids("Miguel's plan is good.").length === 0, "la 's posesiva no se expande ni inventa chunks: " + ids("Miguel's plan is good."));
ok(ids("Blue cars are fast.").length === 0, 'una frase sin chunks no devuelve ninguno: ' + ids("Blue cars are fast."));
ok(!ids("I like thinking").includes('pl03'), 'un pedazo del chunk no cuenta');
// Huecos: todos los segmentos, en orden
ok(ids("I'd rather walk than drive").includes('op14'), '«I\'d rather… than…» con los dos segmentos en orden');
ok(!ids("than walking, I'd rather sleep").includes('op14'), 'los segmentos al revés no cuentan');
// Datos
const L = C.LISTA;
ok(L.length >= 150 && L.length <= 200, 'entre 150 y 200 chunks (hay ' + L.length + ')');
ok(new Set(L.map(c => c.id)).size === L.length, 'ids únicos');
ok(L.every(c => /^[a-z]{2}\d{2}$/.test(c.id)), 'ids con forma xx00');
ok(C.FUN.length === 12, '12 grupos');
ok(L.every(c => C.FUN.some(f => f.id === c.fun)), 'cada chunk en un grupo que existe');
ok(L.every(c => c.esc >= 1 && c.esc <= 3), 'escalón 1, 2 o 3');
ok(L.every(c => c.en && c.es && c.cuando && c.m && c.xe && c.xs), 'ningún campo vacío');
ok(L.every(c => C.enTexto(c.xe).includes(c)), 'cada ejemplo contiene su chunk: ' +
   L.filter(c => !C.enTexto(c.xe).includes(c)).map(c => c.id).join(','));
ok(C.TEMAS.length === 12 && C.TEMAS.every(t => t.ids.length && t.ids.every(i => C.porId(i))), '12 temas con chunks que existen');
ok(C.SALVAVIDAS.every(i => C.porId(i)), 'los salvavidas existen');
ok(JSON.stringify(C.porId('pl03').seg) === '["i am thinking of"]', 'segmentos de pl03: ' + JSON.stringify((C.porId('pl03') || {}).seg));
ok(C.nucleo(C.porId('pl03')) === "I'm thinking of", 'núcleo para buscar en Frases: ' + C.nucleo(C.porId('pl03') || {}));
ok(C.buscar('pensando').some(c => c.id === 'pl03'), 'buscar en español encuentra el chunk');

console.log(fallos ? 'FALLA · ' + fallos + ' de ' + n : 'OK · ' + n + ' pruebas');
process.exit(fallos ? 1 : 0);
