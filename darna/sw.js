/* Darna service worker: keeps the three apps working offline. */
const CACHE = 'darna-v10';
const FILES = [
  './', 'index.html', 'app.html', 'web.html', 'admin.html', 'manifest.webmanifest',
  'shared/core.css', 'shared/fx.js', 'shared/geo.js', 'shared/world.js', 'shared/weather.js', 'shared/seed.js', 'shared/domain.js', 'shared/store.js', 'shared/docs.js', 'shared/ui.js', 'shared/icons3d.js', 'shared/pages.js', 'shared/pages.css',
  'app/app.css', 'app/app.js', 'web/web.css', 'web/web.js', 'admin/admin.css', 'admin/admin.js',
  'img/hero-door.jpg', 'img/ksar-flag.jpg', 'img/left-flowers.jpg', 'img/medina-patio.jpg', 'img/patio-big.jpg',
  'img/phone-sidi.jpg', 'img/phone-villa.jpg', 'img/sidi-house.jpg', 'img/villa-pool.jpg', 'img/icon-192.png', 'img/icon-512.png'
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).pathname.startsWith('/api/')) return; // live data is never cached
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
    if (res.ok && new URL(e.request.url).origin === location.origin) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match('app.html'))));
});
