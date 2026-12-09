/* APP-030 web trial only; never cache external websites or original image data here. */
'use strict';
const CACHE='app030-web-shell-20261209.8',ROOT=new URL('./',self.location.href),ROOT_URL=ROOT.href;
const PATHS=['index.html','style.css?v=8','web-core.js?v=8','app.js?v=8','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const ASSETS=new Set(PATHS.map(p=>new URL(p,ROOT).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(PATHS.map(p=>new Request(new URL(p,ROOT),{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
 if(r.mode==='navigate'&&(u.pathname===ROOT.pathname||u.pathname===ROOT.pathname+'index.html')){
  e.respondWith((async()=>{try{const response=await fetch(r,{cache:'no-store'});if(response.ok)return response}catch{}return (await caches.open(CACHE)).match(new URL('index.html',ROOT))})());return;
 }
 if(ASSETS.has(u.href)&&u.pathname!==ROOT.pathname+'index.html'){
  e.respondWith((async()=>{const cached=await(await caches.open(CACHE)).match(r);return cached||fetch(r)})());
 }
});
