const cache='rw-graphics-bc6063a4bc12f2', items=['./', './index.html', './casual2_male.glb', './casual3_female.glb', './chef_female.glb', './hotelkit.glb', './lexi.glb', './lounge.glb', './marina.glb', './old_classy_male.glb', './quarter0.glb', './quarter1.glb', './quarter2.glb', './quarter3.glb', './relex.glb', './ritsa-photo.glb', './skyline.glb', './suit_female.glb', './suit_male.glb', './worker_male.glb', './art.webp', './guides.glb', './hotels.js', './resort.js', './babylon.js', './loaders.js', './icon-192.png', './icon-512.png', './manifest.webmanifest', './host.glb', './tailors.jpg', './regions.webp', './finishes.webp', './sochi.webp', './next.css', './software.js', './next.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(items.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if((k.startsWith('rw-graphics-')||k.startsWith('relexia-world50-'))&&k!==cache)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);url.search='';
 if(e.request.method!=='GET'||!items.some(n=>new URL(n,self.registration.scope).href===url.href))return
 e.respondWith(caches.open(cache).then(async c=>{if(e.request.mode==='navigate'){try{const r=await fetch(e.request,{cache:'no-store'});if(r.ok){await c.put(url.href,r.clone());return r}}catch{}}return await c.match(url.href)||fetch(e.request)}))
})
