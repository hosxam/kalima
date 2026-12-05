/* Kalima service worker.
   - shell: app files, replaced on every update
   - data:  Quran text, roots and recitation timings, kept across updates
   - audio: saved recitations, managed by the page and never touched here */
const SHELL = 'kalima-shell-v20';
const DATA = 'kalima-data-v1';
const KEEP = [SHELL, DATA, 'kalima-audio-v1'];
const SHELL_FILES = ['./', 'index.html', 'style.min.css', 'kalima.min.js', 'j3d.min.js', 'manifest.webmanifest',
  'fonts/amiri-quran.woff2', 'fonts/newsreader-400-normal.woff2', 'fonts/newsreader-500-normal.woff2', 'fonts/newsreader-600-normal.woff2', 'fonts/newsreader-400-italic.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'img/lava.webp'];
const DATA_FILES = ['data/index.json', 'data/roots.json', 'data/roots_ar.json', 'data/t/sizes.json', 'data/s/1.json', 'data/ar/1.json', 'data/adhkar.json', 'data/pages.json', 'data/vocab.json', 'data/themes.json', 'data/names.json'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const s = await caches.open(SHELL);
    await s.addAll(SHELL_FILES.map((u) => new Request(u, { cache: 'reload' })));
    const d = await caches.open(DATA);
    await Promise.all(DATA_FILES.map((u) => fetch(u, { cache: 'reload' }).then((r) => r.ok && d.put(u, r)).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const names = await caches.keys();
    // carry surah text saved by the first version over to the long-lived data cache
    if (names.includes('kalima-v1')) {
      try {
        const old = await caches.open('kalima-v1'), d = await caches.open(DATA);
        for (const req of await old.keys()) { if (new URL(req.url).pathname.includes('/data/s/')) { const r = await old.match(req); if (r) await d.put(new URL(req.url).pathname, r); } }
      } catch (err) {}
    }
    await Promise.all(names.filter((n) => !KEEP.includes(n)).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return; // recitations stream straight from the network
  if (u.pathname.endsWith('/_audio')) { e.respondWith(savedAudio(req, u.searchParams.get('u'))); return; }
  if (u.pathname.includes('/data/')) {
    e.respondWith((async () => {
      const d = await caches.open(DATA);
      const hit = await d.match(u.pathname);
      if (hit) return hit;
      const r = await fetch(req);
      if (r.ok) d.put(u.pathname, r.clone());
      return r;
    })());
    return;
  }
  e.respondWith((async () => {
    const s = await caches.open(SHELL);
    const key = req.mode === 'navigate' ? 'index.html' : req;
    const hit = await s.match(key, { ignoreSearch: true });
    if (hit) return hit;
    try { const r = await fetch(req); if (r.ok && req.mode !== 'navigate') s.put(req, r.clone()); return r; }
    catch (err) { return (await s.match('index.html')) || Response.error(); }
  })());
});

// Saved recitations, served in byte ranges so long surahs never sit in memory and seeking works.
async function savedAudio(req, url) {
  const hit = await (await caches.open('kalima-audio-v1')).match(url);
  if (!hit) return fetch(url, { mode: 'cors' });
  const blob = await hit.blob(), size = blob.size;
  const range = req.headers.get('range');
  const base = { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes' };
  if (!range) return new Response(blob, { status: 200, headers: { ...base, 'Content-Length': String(size) } });
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  let start = m[1] ? +m[1] : 0, end = m[2] ? +m[2] : size - 1;
  if (!m[1] && m[2]) { start = Math.max(0, size - +m[2]); end = size - 1; }
  end = Math.min(end, size - 1);
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { ...base, 'Content-Range': `bytes */${size}` } });
  return new Response(blob.slice(start, end + 1), { status: 206, headers: { ...base, 'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${size}` } });
}
