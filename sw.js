/* Приложение работает без интернета: сначала сеть (свежая версия), при сбое — сохранённая копия */
const C = 'goedzo-5';
const BASE = ['./', 'index.html', 'css/app.css', 'js/parse.js', 'js/answer.js', 'js/gen.js', 'js/store.js', 'js/voice.js', 'js/app.js', 'content/index.json', 'content/glos.txt', 'content/hulp.txt', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon.svg'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C); await c.addAll(BASE);
  const ix = await (await fetch('content/index.json')).json(); await c.addAll([...ix.les.map(n => `content/les${n}.txt`), ...(ix.werk ? [`content/${ix.werk}.txt`] : [])]); self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== C && k.startsWith('goedzo')) await caches.delete(k); await clients.claim(); })()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return; const u = new URL(e.request.url), own = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (!own && !font) return;
  e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(e.request, { ignoreSearch: own });
    if (font && hit) return hit;
    try {
      const t = new AbortController(), id = hit && setTimeout(() => t.abort(), 5000), r = await fetch(e.request, own && e.request.mode !== 'navigate' ? { signal: t.signal, cache: 'no-cache' } : {}); clearTimeout(id);
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r;
    } catch (x) { return hit || (e.request.mode === 'navigate' && await c.match('index.html')) || Response.error(); }
  })());
});
