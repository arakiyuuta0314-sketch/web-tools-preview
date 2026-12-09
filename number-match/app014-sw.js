const cacheName = 'app014-web-v15';
const files = ['./', './index.html', './shared-layout.css', './shared-feedback.css',
  './app014.js?v=15', './app014.css?v=15', './app014-hint.js?v=15', './app014-pack-v1.json', './app014-pack-v2.json',
  './game-sfx-keep.wav', './game-sfx-cross.wav', './game-sfx-match.wav', './game-sfx-multi.wav', './game-sfx-clear.wav', './game-sfx-perfect.wav'];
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
  if (request.method !== 'GET') return;
  const url = new URL(request.url), scope = new URL(self.registration.scope);
  const isEntry = request.mode === 'navigate' && url.origin === scope.origin &&
    (url.pathname === scope.pathname || url.pathname === scope.pathname+'index.html');
  if (!isEntry && !files.some(file => new URL(file, self.registration.scope).href === request.url)) return;
  event.respondWith(fetch(request, {cache: 'reload'}).catch(() => caches.open(cacheName).then(cache => cache.match(isEntry ? new URL('./index.html', scope).href : request))));
});
