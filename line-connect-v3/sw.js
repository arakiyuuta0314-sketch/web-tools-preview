const APP015_REVISION = "ff2f2b467abaac596d36b7ca384eb5b4ed0b9c2b4818d3ddeda9be7a4cf51e8b";
﻿const assets = ['./','index.html','app.js','style.css','shared-layout.css','shared-feedback.css'];
const scope = self.registration.scope;
const prefix = 'app015:'+scope+':';
const cacheName = prefix+APP015_REVISION;
const urls = assets.map(asset => new URL(asset,scope).href);
const allowed = new Set(urls);

self.addEventListener('install',event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(urls.map(url => new Request(url,{cache:'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate',event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event => {
  const {request} = event;
  const url = new URL(request.url);
  url.search = '';
  if (request.method !== 'GET' || !allowed.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(url.href) ?? fetch(request);
  })());
});
