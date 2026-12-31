// Internet nélküli játék: ha van hálózat, a friss fájl jön, ha nincs, az elmentett példány.
const CACHE = 'tarsasjatekok';
const GAME = ['index.html', 'style.css', 'engine.js', 'game.js', 'icon-180.png', 'icon-192.png'];
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'kozos/net.js', 'kozos/config.js', 'kozos/mqtt.min.js', ...['palota/', 'metro/'].flatMap(d => [d, ...GAME.map(f => d + f)])];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.delete('palotaepito').then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || Response.error())));
});
