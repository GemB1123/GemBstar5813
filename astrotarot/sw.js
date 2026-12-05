/* AstroTarot offline (Home Screen app): the page is fetched fresh when online, everything else is kept for offline use. */
const C = 'astrotarot-v22', PRE = ['./', 'places.txt', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png', "jpl/c+000.bin","jpl/c+001.bin","jpl/c+002.bin","jpl/c+003.bin","jpl/c+004.bin","jpl/c+005.bin","jpl/c-001.bin","jpl/c-002.bin","jpl/c-003.bin","jpl/c-004.bin","jpl/c-005.bin","jpl/c-006.bin"];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(PRE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const page = r.mode === 'navigate';
  if (page) { e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put('./', cp)); return res; }).catch(() => caches.match('./'))); return; }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok && (r.url.startsWith(self.location.origin))) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; })));
});
