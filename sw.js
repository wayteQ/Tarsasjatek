// Internet nélküli játék: ha van hálózat, a friss fájl jön, ha nincs, az elmentett példány.
const CACHE = 'tarsasjatekok';
const GAME = ['index.html', 'style.css', 'engine.js', 'game.js', 'icon-180.png', 'icon-192.png'];
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'kozos/net.js', 'kozos/config.js', 'kozos/mqtt.min.js', 'kozos/room.js', 'kozos/jelzes.js', 'kozos/kozos.css', 'birodalom/rajzok.js', 'birodalom/lapok.js', 'palota/robot.js', 'metro/robot.js', ...['palota/', 'metro/', 'birodalom/'].flatMap(d => [d, ...GAME.map(f => d + f)])];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.delete('palotaepito').then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // A saját fájloknál mindig megkérdezi a tárhelyet, van-e újabb, így nem ragad be a régi változat
  const own = new URL(e.request.url).origin === location.origin;
  e.respondWith(fetch(own ? new Request(e.request.url, {cache: 'no-cache', credentials: 'same-origin'}) : e.request).then(r => {
    if (r.redirected && e.request.mode === 'navigate') return Response.redirect(r.url);
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || Response.error())));
});
