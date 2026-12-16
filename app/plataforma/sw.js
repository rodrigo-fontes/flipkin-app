// FlipKin · capas no aparelho (Issue #759). Service worker SÓ para imagens de capa: guarda no próprio aparelho da pessoa as capas
// do Open Library e do Google Livros que a estante mostra, para não baixá-las toda hora. Não guarda páginas, scripts nem dados do
// app (nada de versão antiga presa) e nada vai para o nosso servidor (a licença das capas é de terceiros, #150).
// Regras: cache primeiro enquanto a cópia tem menos de 30 dias; passou disso, baixa de novo (e, se a rede falhar, usa a cópia velha);
// no máximo 150 capas (sai a mais antiga); só entra o que o site deixa ler (CORS) e respondeu bem, então capa que não existe nunca fica guardada.
const CACHE = 'fk-capas-v1';
const CACHE_ASSETS = 'fk-assets-v1';
const MAX = 150;
const VALIDADE = 30 * 24 * 3600 * 1000;
const CAPA = /^https:\/\/(?:covers\.openlibrary\.org\/b\/|books\.google\.com\/books\/content\?)/;
const ORIGEM = (self.location && self.location.origin) || (self.registration ? new URL(self.registration.scope).origin : '');
const ASSET_EXT = /\.(?:css|m?js|woff2?|json)$/i;
const META = new URL('__capas_meta__', self.registration ? self.registration.scope : 'https://fk.invalid/').href;   // data de cada capa guardada

let fila = Promise.resolve();   // uma escrita de cada vez no índice de datas
const emFila = (f) => { const p = fila.then(f, f); fila = p.catch(() => {}); return p; };

async function lerMeta(cache) {
  try { const r = await cache.match(META); const o = r ? await r.json() : {}; return o && typeof o === 'object' ? o : {}; } catch { return {}; }
}
const gravarMeta = (cache, meta) => cache.put(META, new Response(JSON.stringify(meta), { headers: { 'content-type': 'application/json' } }));

async function guardar(cache, url, resposta, agora) {
  await cache.put(url, resposta);
  const meta = await lerMeta(cache);
  meta[url] = agora;
  const urls = Object.keys(meta).sort((a, b) => meta[a] - meta[b]);
  for (const velha of urls.slice(0, Math.max(0, urls.length - MAX))) { delete meta[velha]; await cache.delete(velha); }
  await gravarMeta(cache, meta);
}

async function capa(pedido, agora = () => Date.now()) {
  const url = pedido.url;
  let cache, guardada = null, meta = {};
  try { cache = await caches.open(CACHE); guardada = await cache.match(url); meta = await lerMeta(cache); } catch { cache = null; }
  if (guardada && meta[url] && agora() - meta[url] < VALIDADE) return guardada;
  try {
    const r = await fetch(url, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (cache && r.ok && r.type === 'cors') await emFila(() => guardar(cache, url, r.clone(), agora())).catch(() => {});
    return r;
  } catch {
    if (guardada) return guardada;   // sem rede: a cópia velha é melhor que capa nenhuma
    try { return await fetch(pedido); } catch { return Response.error(); }   // site sem CORS: passa direto, como se o worker não existisse
  }
}

function assetVersionado(rawUrl) {
  if (!ORIGEM) return false;
  try {
    const u = new URL(rawUrl);
    if (u.origin !== ORIGEM) return false;
    if (u.pathname.endsWith('/sw.js') || !ASSET_EXT.test(u.pathname)) return false;
    const v = u.searchParams.get('v');
    return Boolean(v && /^[0-9a-z_-]{4,}$/i.test(v));
  } catch {
    return false;
  }
}

async function asset(pedido) {
  let cache;
  try {
    cache = await caches.open(CACHE_ASSETS);
    const guardada = await cache.match(pedido);
    if (guardada) return guardada;
  } catch { cache = null; }
  try {
    const r = await fetch(pedido);
    if (cache && r && r.ok && r.type !== 'opaque' && r.type !== 'error') await cache.put(pedido, r.clone()).catch(() => {});
    return r;
  } catch {
    return Response.error();
  }
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) {
    if ((n.startsWith('fk-capas-') && n !== CACHE) || (n.startsWith('fk-assets-') && n !== CACHE_ASSETS)) await caches.delete(n);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (r.destination === 'image' && CAPA.test(r.url)) {
    e.respondWith(capa(r));
    return;
  }
  if (assetVersionado(r.url)) {
    e.respondWith(asset(r));
  }
});

self.__capaDoFlipkin = capa;   // só para o teste
self.__assetDoFlipkin = asset;   // só para o teste
