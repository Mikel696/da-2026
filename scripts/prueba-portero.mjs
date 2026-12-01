// Prueba del portero (worker/portero.js) sin red: llaves ES256 propias, JWKS y archivos simulados.
// node scripts/prueba-portero.mjs
import portero from '../worker/portero.js';

const SUPA = 'https://ejemplo.supabase.co';
const UID = '11111111-2222-3333-4444-555555555555';
const env = { SUPA_URL: SUPA, SUPA_ANON: 'anon', ALLOWED_UID: UID,
  ASSETS: { fetch: async (r) => {
    const p = new URL(r.url).pathname;
    if (p === '/frontend/') return new Response('<h1>CEREBRO</h1>', { headers: { 'Content-Type': 'text/html' } });
    if (p === '/frontend') return new Response(null, { status: 307, headers: { Location: '/frontend/' } });
    if (p === '/CLAUDE.md') return new Response('secreto');
    return new Response('no', { status: 404 });
  } } };

const b64u = (buf) => Buffer.from(buf).toString('base64url');
const par = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const otro = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', par.publicKey)), kid: 'k1', alg: 'ES256' };
globalThis.fetch = async (u) => String(u).endsWith('/jwks.json') ? new Response(JSON.stringify({ keys: [jwk] })) : new Response('', { status: 500 });

async function firmar(claims, llave = par.privateKey, kid = 'k1') {
  const h = b64u(JSON.stringify({ alg: 'ES256', kid, typ: 'JWT' }));
  const p = b64u(JSON.stringify(claims));
  const s = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, llave, new TextEncoder().encode(h + '.' + p));
  return h + '.' + p + '.' + b64u(s);
}
const ahora = Math.floor(Date.now() / 1000);
const base = { sub: UID, iss: SUPA + '/auth/v1', aud: 'authenticated', exp: ahora + 3600 };
const bueno = await firmar(base);

const pedir = (ruta, { cookie, nav = true, metodo = 'GET', cuerpo } = {}) => portero.fetch(new Request('https://cerebro.test' + ruta, {
  method: metodo, body: cuerpo, headers: { ...(cookie ? { Cookie: 'cb_sesion=' + cookie } : {}), ...(nav ? { 'Sec-Fetch-Mode': 'navigate', Accept: 'text/html' } : {}) } }), env);

let fallas = 0;
const ver = (nombre, cond) => { console.log((cond ? '✅ ' : '❌ ') + nombre); if (!cond) fallas++; };

let r = await pedir('/da-2026/frontend/');
ver('sin cookie → a la pantalla de entrada', r.status === 302 && r.headers.get('Location').includes('/entrar?next='));
r = await pedir('/da-2026/CLAUDE.md', { nav: false });
ver('sin cookie, archivo suelto → 401 sin contenido', r.status === 401 && !(await r.text()).includes('secreto'));
r = await pedir('/entrar');
const html = await r.text();
ver('pantalla de entrada visible y sin datos personales', r.status === 200 && !/Miguel|Barros|1063/.test(html));
r = await pedir('/da-2026/frontend/', { cookie: bueno });
ver('sesión válida de Miguel → entra', r.status === 200 && (await r.text()).includes('CEREBRO'));
ver('respuesta marcada privada', r.headers.get('Cache-Control').includes('private'));
r = await pedir('/da-2026/frontend', { cookie: bueno });
ver('redirección interna conserva /da-2026', r.status === 307 && r.headers.get('Location').endsWith('/da-2026/frontend/'));
r = await pedir('/', { cookie: bueno });
ver('raíz → /da-2026/frontend/', r.status === 302 && r.headers.get('Location').endsWith('/da-2026/frontend/'));
r = await pedir('/da-2026/frontend/', { cookie: await firmar({ ...base, sub: 'otro-usuario' }) });
ver('otro usuario de Supabase → fuera', r.status === 302);
r = await pedir('/da-2026/frontend/', { cookie: await firmar(base, otro.privateKey) });
ver('firma falsa → fuera', r.status === 302);
r = await pedir('/da-2026/frontend/', { cookie: await firmar({ ...base, exp: ahora - 2 * 86400 }) });
ver('vencido hace 2 días → fuera', r.status === 302);
r = await pedir('/da-2026/frontend/', { cookie: await firmar({ ...base, exp: ahora - 3600 }) });
ver('vencido hace 1 h (gracia) → entra', r.status === 200);
r = await pedir('/da-2026/frontend/', { cookie: await firmar({ ...base, iss: 'https://otro.supabase.co/auth/v1' }) });
ver('otro proyecto de Supabase → fuera', r.status === 302);
const [h, , s] = bueno.split('.');
r = await pedir('/da-2026/frontend/', { cookie: h + '.' + b64u(JSON.stringify({ ...base, exp: ahora + 99999 })) + '.' + s });
ver('token alterado → fuera', r.status === 302);
r = await pedir('/__sesion', { metodo: 'POST', cuerpo: bueno, nav: false });
ver('fijar sesión válida → cookie HttpOnly', r.status === 204 && /HttpOnly; Secure/.test(r.headers.get('Set-Cookie')));
r = await pedir('/__sesion', { metodo: 'POST', cuerpo: await firmar({ ...base, exp: ahora - 60 }), nav: false });
ver('fijar sesión vencida → rechazada', r.status === 401);
r = await pedir('/robots.txt', { nav: false });
ver('robots.txt prohíbe indexar', (await r.text()).includes('Disallow: /'));

console.log(fallas ? `\n${fallas} falla(s)` : '\nTodo en verde');
process.exit(fallas ? 1 : 0);
