/* Earthstrology Planetarium, installed (Gemini + Savannah, Dec 18 2026): the app page is checked fresh when online
   (a quick "has it changed?" ask, so an unchanged 13 MB page isn't downloaded again) and kept for offline use, with
   its place list, icons, and fonts. */
const C = 'pln-app-v18', PRE = ['app.html', 'places.txt', 'planetarium.webmanifest', 'obs-tile-gold-1220-192.png', 'obs-tile-gold-1220-512.png', 'obs-tile-gold-1220-180.png', 'obs-tile-gold-1220-32.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(PRE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('pln-app-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put('app.html', cp)); } return res; }).catch(() => caches.match('app.html'))); return; }
  const u = new URL(r.url), mine = u.origin === self.location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!mine && !font) return;
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; })));
});
