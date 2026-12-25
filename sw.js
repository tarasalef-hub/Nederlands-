/* Приложение работает без интернета: сначала сеть (свежая версия), при сбое — сохранённая копия */
const C = 'goedzo-8';
const AC = 'goedzo-audio'; // звук: сохраняется после прослушивания и по кнопке «Скачать звук урока»
const BASE = ['./', 'index.html', 'css/app.css', 'js/parse.js', 'js/answer.js', 'js/gen.js', 'js/store.js', 'js/voice.js', 'js/app.js', 'content/index.json', 'content/glos.txt', 'content/hulp.txt', 'content/audio.json', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon.svg'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C); await c.addAll(BASE);
  const ix = await (await fetch('content/index.json')).json(); await c.addAll([...ix.les.map(n => `content/les${n}.txt`), ...[ix.werk, ...(ix.ex || []), ix.a2].filter(Boolean).map(n => `content/${n}.txt`)]); self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== C && k !== AC && k.startsWith('goedzo')) await caches.delete(k);
  try { const v = (await (await fetch('content/audio.json')).json()).v, c = await caches.open(AC); for (const r of await c.keys()) if (!r.url.includes(`/audio/${v}/`)) await c.delete(r); } catch (x) {} // звук прежнего голоса
  await clients.claim(); })()));
async function audio(q) {
  const c = await caches.open(AC); let r = await c.match(q.url);
  if (!r) { r = await fetch(q.url); if (!r.ok) return r; await c.put(q.url, r.clone()); }
  const g = /bytes=(\d+)-(\d*)/.exec(q.headers.get('range') || ''); if (!g) return r;
  const b = await r.arrayBuffer(), s = +g[1], t = g[2] ? Math.min(+g[2], b.byteLength - 1) : b.byteLength - 1;
  return new Response(b.slice(s, t + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${s}-${t}/${b.byteLength}`, 'Content-Length': String(t - s + 1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return; const u = new URL(e.request.url), own = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (!own && !font) return;
  if (own && /\/audio\/.+\.mp3$/.test(u.pathname)) return e.respondWith(audio(e.request));
  e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(e.request, { ignoreSearch: own });
    if (font && hit) return hit;
    try {
      const t = new AbortController(), id = hit && setTimeout(() => t.abort(), 5000), r = await fetch(e.request, own && e.request.mode !== 'navigate' ? { signal: t.signal, cache: 'no-cache' } : {}); clearTimeout(id);
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r;
    } catch (x) { return hit || (e.request.mode === 'navigate' && await c.match('index.html')) || Response.error(); }
  })());
});
