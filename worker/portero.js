// Portero del Cerebro (1-dic-2026). Ningún archivo sale sin la sesión de Supabase de Miguel.
// Verifica la firma ES256 con la llave pública de Supabase (JWKS): no guarda secretos.
// Plan y motivo: docs/plan-candado.md

const COOKIE = 'cb_sesion';
const GRACIA_S = 24 * 3600;        // un token vencido hace menos de 24 h aún abre (las pestañas lo renuevan)
const COOKIE_MAX_S = 30 * 24 * 3600;
const PREFIJO = '/da-2026';        // mismas rutas que en GitHub Pages

let _llaves = null, _llavesAt = 0;

const b64u = (s) => {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
};
const json = (bytes) => JSON.parse(new TextDecoder().decode(bytes));

export async function importarLlaves(jwks) {
  const out = {};
  for (const k of jwks.keys || []) {
    if (k.kty !== 'EC' || k.crv !== 'P-256') continue;
    out[k.kid] = await crypto.subtle.importKey('jwk', k, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  }
  return out;
}

async function llaves(env, forzar) {
  if (!forzar && _llaves && Date.now() - _llavesAt < 3600e3) return _llaves;
  const r = await fetch(env.SUPA_URL + '/auth/v1/.well-known/jwks.json', { cf: { cacheTtl: 3600 } });
  if (!r.ok) return _llaves || {};
  _llaves = await importarLlaves(await r.json());
  _llavesAt = Date.now();
  return _llaves;
}

// gracia = segundos que se aceptan después de exp. Para fijar la cookie se exige 0.
export async function verificarToken(tok, mapa, env, gracia, ahora = Date.now() / 1000) {
  try {
    const partes = String(tok || '').split('.');
    if (partes.length !== 3) return false;
    const [h, p, s] = partes;
    const H = json(b64u(h));
    if (H.alg !== 'ES256') return false;
    const llave = await mapa(H.kid);
    if (!llave) return false;
    const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, llave, b64u(s), new TextEncoder().encode(h + '.' + p));
    if (!ok) return false;
    const P = json(b64u(p));
    return P.sub === env.ALLOWED_UID && P.iss === env.SUPA_URL + '/auth/v1' && P.aud === 'authenticated'
      && typeof P.exp === 'number' && P.exp + gracia > ahora;
  } catch {
    return false;
  }
}

const mapaDe = (env) => async (kid) => (await llaves(env))[kid] || (await llaves(env, true))[kid];

const leerCookie = (req) => {
  const m = (req.headers.get('Cookie') || '').match(/(?:^|;\s*)cb_sesion=([^;]+)/);
  return m ? m[1] : '';
};

const destinoSeguro = (n) => (n && n.startsWith('/') && !n.startsWith('//') ? n : PREFIJO + '/frontend/');

const privado = (resp) => {
  const r = new Response(resp.body, resp);
  r.headers.set('Cache-Control', 'private, no-cache');
  r.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return r;
};

function paginaEntrar(env) {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Acceso</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d1117;color:#e6edf3;font:16px system-ui,sans-serif}
form{width:min(340px,90vw);display:grid;gap:12px;padding:28px;border:1px solid #30363d;border-radius:12px;background:#161b22}
h1{margin:0 0 4px;font-size:20px}input,button{font:inherit;padding:10px 12px;border-radius:8px;border:1px solid #30363d;background:#0d1117;color:inherit}
button{background:#238636;border-color:#238636;cursor:pointer}.link{background:none;border:0;padding:0;color:#8b949e;font-size:14px;text-decoration:underline;justify-self:start}#msg,#msg2{min-height:1.2em;font-size:14px;color:#f0883e}
[hidden]{display:none!important}</style></head>
<body><form id="f" hidden><h1>Acceso privado</h1><input id="e" type="email" autocomplete="username" placeholder="Correo" required>
<input id="p" type="password" autocomplete="current-password" placeholder="Contraseña" required><button>Entrar</button>
<button type="button" id="olvide" class="link">Olvidé mi contraseña</button><div id="msg"></div></form>
<form id="r" hidden><h1>Contraseña nueva</h1><input id="n1" type="password" autocomplete="new-password" placeholder="Contraseña nueva (mínimo 8)" minlength="8" required>
<input id="n2" type="password" autocomplete="new-password" placeholder="Repítela" minlength="8" required><button>Guardar y entrar</button><div id="msg2"></div></form>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js"></script>
<script>
const SB = supabase.createClient(${JSON.stringify(env.SUPA_URL)}, ${JSON.stringify(env.SUPA_ANON)}, {auth:{persistSession:true,autoRefreshToken:true}});
const destino = new URLSearchParams(location.search).get('next') || '';
const ir = () => location.replace(destino.startsWith('/') && !destino.startsWith('//') ? destino : '${PREFIJO}/frontend/');
const fijar = async (s) => s && (await fetch('/__sesion', {method:'POST', body:s.access_token})).ok;
const msg = (t) => document.getElementById('msg').textContent = t;
const msg2 = (t) => document.getElementById('msg2').textContent = t;
const recup = /type=recovery/.test(location.hash + location.search);
const nueva = () => { document.getElementById('f').hidden = true; document.getElementById('r').hidden = false; };
SB.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY') nueva(); });
(async () => {
  let { data: { session } } = await SB.auth.getSession();
  if (recup) return session ? nueva() : (document.getElementById('f').hidden = false, msg('El enlace venció o ya se usó: pide otro.'));
  if (session && session.expires_at * 1000 - Date.now() < 300000) session = (await SB.auth.refreshSession()).data.session;
  if (await fijar(session)) return ir();
  document.getElementById('f').hidden = false;
})();
document.getElementById('f').addEventListener('submit', async (ev) => {
  ev.preventDefault(); msg('');
  const { data, error } = await SB.auth.signInWithPassword({ email: e.value.trim(), password: p.value });
  if (error) return msg('No se pudo entrar: revisa el correo y la contraseña (' + error.message + ').');
  if (await fijar(data.session)) return ir();
  await SB.auth.signOut(); msg('Esta cuenta no tiene acceso.');
});
document.getElementById('olvide').addEventListener('click', async () => {
  const correo = e.value.trim();
  if (!correo) return msg('Escribe tu correo arriba y vuelve a tocar «Olvidé mi contraseña».');
  const { error } = await SB.auth.resetPasswordForEmail(correo, { redirectTo: location.origin + '/entrar' });
  msg(error ? 'No se pudo enviar: ' + error.message : 'Si ese correo tiene cuenta, te llegó un enlace. Ábrelo en este equipo.');
});
document.getElementById('r').addEventListener('submit', async (ev) => {
  ev.preventDefault(); msg2('');
  if (n1.value !== n2.value) return msg2('Las dos contraseñas no son iguales.');
  const { error } = await SB.auth.updateUser({ password: n1.value });
  if (error) return msg2('No se pudo guardar: ' + error.message);
  const { data: { session } } = await SB.auth.getSession();
  history.replaceState(null, '', location.pathname);
  if (await fijar(session)) return ir();
  await SB.auth.signOut(); msg2('Esta cuenta no tiene acceso.');
});
</script></body></html>`;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const ruta = url.pathname;

    if (ruta === '/__sesion' && req.method === 'POST') {
      const tok = (await req.text()).trim();
      if (!(await verificarToken(tok, mapaDe(env), env, 0))) return new Response('no', { status: 401 });
      return new Response(null, { status: 204, headers: {
        'Set-Cookie': `${COOKIE}=${tok}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${COOKIE_MAX_S}`,
        'Cache-Control': 'no-store' } });
    }
    if (ruta === '/__salir') {
      return new Response(null, { status: 302, headers: {
        'Location': '/entrar', 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` } });
    }
    if (ruta === '/entrar') {
      return new Response(paginaEntrar(env), { headers: {
        'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
    }
    if (ruta === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain' } });

    if (!(await verificarToken(leerCookie(req), mapaDe(env), env, GRACIA_S))) {
      const navega = req.headers.get('Sec-Fetch-Mode') === 'navigate' || (req.headers.get('Accept') || '').includes('text/html');
      if (navega) return Response.redirect(url.origin + '/entrar?next=' + encodeURIComponent(ruta + url.search), 302);
      return new Response('Acceso privado', { status: 401, headers: { 'Cache-Control': 'no-store' } });
    }

    if (ruta === '/' || ruta === PREFIJO) return Response.redirect(url.origin + destinoSeguro(''), 302);
    if (!ruta.startsWith(PREFIJO + '/')) return new Response('No encontrado', { status: 404 });
    const interno = new URL(ruta.slice(PREFIJO.length) + url.search, url.origin);
    const resp = await env.ASSETS.fetch(new Request(interno, req));
    if (resp.status >= 300 && resp.status < 400) {
      const loc = resp.headers.get('Location');
      if (loc) {
        const l = new URL(loc, url.origin);
        return Response.redirect(url.origin + PREFIJO + l.pathname + l.search, resp.status);
      }
    }
    return privado(resp);
  },
};
