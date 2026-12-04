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
// Trozos demasiado lejos (revisión final 3-dic): «I was born… [11 palabras]… when» no es «I was… when…»
ok(ids("I was cooking when she arrived.").includes('pa15'), '«I was… when…» con el hueco corto cuenta');
ok(!ids("I was born in Cali. My family moved to Bogotá many years later, when she arrived.").includes('pa15'),
   'trozos separados por más de 6 palabras no cuentan: ' + ids("I was born in Cali. My family moved to Bogotá many years later, when she arrived."));
ok(!ids("I like my job. The bus to the office is slow because it is cheap.").includes('op11'), '«I like… because…» lejos no cuenta');
ok(ids("I was born in Cali. I was tired when she arrived.").includes('pa15'), 'si la segunda aparición sí está cerca, cuenta');
// Un chunk metido dentro de otro más largo no cuenta aparte
ok(ids("I agree with you.").join() === 'ac02', '«I agree with you» es ac02, no ac01 + ac02: ' + ids("I agree with you."));
ok(ids("Could you speak more slowly?").join() === 're02', '«Could you speak more slowly?» es re02, no pd01: ' + ids("Could you speak more slowly?"));
ok(ids("I'd like to travel.").join() === 'pl04', '«I\'d like to» es pl04, no pd11: ' + ids("I'd like to travel."));
ok(ids("I agree. And I agree with you about the price.").includes('ac01'), 'si también aparece suelto, cuenta');
// Falsos positivos: «kind of» y «no way» de determinante, no de reacción
ok(!ids("What kind of music do you like?").includes('pe11'), '«What kind of music» no es «Kind of.»');
ok(ids("It's kind of hard.").includes('pe11'), '«It\'s kind of hard» sí es pe11');
ok(!ids("There's no way to know.").includes('rx03'), '«there is no way to» no es «No way!»');
ok(ids("No way! Really?").includes('rx03'), '«No way!» sí es rx03');
// usa(): la pregunta «¿lleva este chunk?» sin quitar los anidados (para el enlace a Frases)
ok(C.usa("I'd like to travel.", C.porId('pd11')) === true, 'usa() ve pd11 dentro de «I\'d like to»');
// Buscar en español sin tildes (revisión final 3-dic)
ok(C.buscar('dejame').length > 0 && C.buscar('dejame').length === C.buscar('déjame').length, '«dejame» encuentra lo mismo que «déjame»');
ok(C.buscar('como se dice').some(c => c.id === 're04'), '«como se dice» sin tilde encuentra re04');
ok(C.buscar('podrias').length === C.buscar('podrías').length && C.buscar('podrias').length > 0, '«podrias» sin tilde');

// Datos
const L = C.LISTA;
ok(L.length >= 150 && L.length <= 200, 'entre 150 y 200 chunks (hay ' + L.length + ')');
ok(new Set(L.map(c => c.id)).size === L.length, 'ids únicos');
ok(L.every(c => /^[a-z]{2}\d{2}$/.test(c.id)), 'ids con forma xx00');
ok(C.FUN.length === 12, '12 grupos');
ok(L.every(c => C.FUN.some(f => f.id === c.fun)), 'cada chunk en un grupo que existe');
ok(L.every(c => c.esc >= 1 && c.esc <= 3), 'escalón 1, 2 o 3');
ok(L.every(c => c.en && c.es && c.cuando && c.m && c.xe && c.xs), 'ningún campo vacío');
ok(L.every(c => C.usa(c.xe, c)), 'cada ejemplo contiene su chunk: ' +
   L.filter(c => !C.usa(c.xe, c)).map(c => c.id).join(','));
ok(C.TEMAS.length === 12 && C.TEMAS.every(t => t.ids.length && t.ids.every(i => C.porId(i))), '12 temas con chunks que existen');
ok(C.SALVAVIDAS.every(i => C.porId(i)), 'los salvavidas existen');
ok(JSON.stringify(C.porId('pl03').seg) === '["i am thinking of"]', 'segmentos de pl03: ' + JSON.stringify((C.porId('pl03') || {}).seg));
ok(C.nucleo(C.porId('pl03')) === "I'm thinking of", 'núcleo para buscar en Frases: ' + C.nucleo(C.porId('pl03') || {}));
ok(C.buscar('pensando').some(c => c.id === 'pl03'), 'buscar en español encuentra el chunk');

console.log(fallos ? 'FALLA · ' + fallos + ' de ' + n : 'OK · ' + n + ' pruebas');
process.exit(fallos ? 1 : 0);
