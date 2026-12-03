/* Kalima service worker: app shell cached up front, surah data cached as you read (or all at once from Settings). */
const V = 'kalima-v1';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'scenes.js', 'manifest.webmanifest', 'data/index.json', 'data/roots.json',
  'fonts/amiri-quran.woff2', 'fonts/cormorant-400-normal.woff2', 'fonts/cormorant-500-normal.woff2', 'fonts/cormorant-600-normal.woff2',
  'fonts/cormorant-400-italic.woff2', 'fonts/cormorant-500-italic.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'data/s/1.json'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // audio streams straight from the network
  const isData = u.pathname.includes('/data/s/');
  if (isData && e.request.cache === 'reload') { // "save offline" pass from Settings
    e.respondWith(fetch(e.request).then((r) => { const cl = r.clone(); caches.open(V).then((c) => c.put(u.pathname, cl)); return r; }).catch(() => caches.match(u.pathname)));
    return;
  }
  // cache first, then network (and remember it)
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match(u.pathname).then((h2) => h2 || fetch(e.request).then((r) => {
    if (r.ok) { const cl = r.clone(); caches.open(V).then((c) => c.put(e.request, cl)); }
    return r;
  }))));
});
