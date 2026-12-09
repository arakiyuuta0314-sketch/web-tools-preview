const cacheName = 'app014-web-v10';
const files = ['./', './index.html', './shared-layout.css', './shared-feedback.css',
  './app014.js?v=10', './app014.css?v=10', './app014-hint.js?v=10', './app014-pack-v1.json', './app014-pack-v2.json'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(files.map(file => new Request(new URL(file, self.registration.scope), {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('app014-web-') && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !files.some(file => new URL(file, self.registration.scope).href === request.url)) return;
  event.respondWith(fetch(request, {cache: 'reload'}).catch(() => caches.open(cacheName).then(cache => cache.match(request))));
});
