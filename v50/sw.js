const cache='relexia-world50-24';
const items=['./','./index.html','./manifest.webmanifest','./art.webp','./guides.glb','./icon-192.png','./icon-512.png','./babylon.js','./loaders.js','./hotels.js','./resort.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(items.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('relexia-world50-')&&k!==cache)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);url.search='';
 if(e.request.method!=='GET'||!items.some(n=>new URL(n,self.registration.scope).href===url.href))return
 e.respondWith(caches.open(cache).then(async c=>{if(e.request.mode==='navigate'){try{const r=await fetch(e.request,{cache:'no-store'});if(r.ok){await c.put(url.href,r.clone());return r}}catch{}}return await c.match(url.href)||fetch(e.request)}))
})
