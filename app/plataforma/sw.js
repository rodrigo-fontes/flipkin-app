// FlipKin · capas no aparelho (Issue #759). Service worker SÓ para imagens de capa: guarda no próprio aparelho da pessoa as capas
// do Open Library e do Google Livros que a estante mostra, para não baixá-las toda hora. Não guarda páginas, scripts nem dados do
// app (nada de versão antiga presa) e nada vai para o nosso servidor (a licença das capas é de terceiros, #150).
// Regras: cache primeiro enquanto a cópia tem menos de 30 dias; passou disso, baixa de novo (e, se a rede falhar, usa a cópia velha);
// no máximo 150 capas (sai a mais antiga); só entra o que o site deixa ler (CORS) e respondeu bem, então capa que não existe nunca fica guardada.
const CACHE = 'fk-capas-v1';
const MAX = 150;
const VALIDADE = 30 * 24 * 3600 * 1000;
const CAPA = /^https:\/\/(?:covers\.openlibrary\.org\/b\/|books\.google\.com\/books\/content\?)/;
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

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('fk-capas-') && n !== CACHE) await caches.delete(n);   // versões velhas do cache de capas
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || r.destination !== 'image' || !CAPA.test(r.url)) return;   // tudo o mais segue direto para a rede
  e.respondWith(capa(r));
});

self.__capaDoFlipkin = capa;   // só para o teste
