// APP-019 preview: immutable versioned assets, network-first navigation and offline fallback.
const assets=["./index.html?_previewAsset=14","./app.js?_previewAsset=14","./catalog.json?_previewAsset=14","./style.css?_previewAsset=14","./shared-layout.css?_previewAsset=14","./shared-feedback.css?_previewAsset=14","./arrow-mark.svg?_previewAsset=14","./manifest.webmanifest?_previewAsset=14"];
const index=new URL(assets[0],self.registration.scope).href;
const prefix='app019:'+self.registration.scope+':';
const key=prefix+new URL(index).searchParams.get('_previewAsset');
const paths=new Set(assets.map(n=>new URL(n,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(cache=>cache.addAll(assets.map(n=>new Request(n,{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const old of await caches.keys())if(old.startsWith(prefix)&&old!==key)await caches.delete(old);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==location.origin||!url.href.startsWith(self.registration.scope))return;
  if(request.mode==='navigate'){
    event.respondWith(fetch(request,{cache:'no-store'}).catch(async()=> (await (await caches.open(key)).match(index))||Response.error()));
  }else if(paths.has(url.href)){
    event.respondWith(caches.open(key).then(async cache=>(await cache.match(url.href))??fetch(request)));
  }
  // Unmatched URLs (future asset versions and preview-version.json) go to the network.
});
