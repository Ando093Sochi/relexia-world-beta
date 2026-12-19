// Scope cache ownership to this preview. No bulk download of the legacy 3D world.
const prefix='rw-graphics-mobile57-'+self.registration.scope+'-',cache=prefix+'@@HASH@@'
const assets=@@ASSETS@@
const paths=new Set(assets.map(k=>new URL(k,self.registration.scope).href))
const first=assets.filter(k=>k.startsWith('./art/')||k.startsWith('./photos/')||['./manifest.webmanifest','./icon-192.png','./icon-512.png','./art.webp','./regions.webp','./finishes.webp','./sochi.webp','./tailors.jpg'].includes(k)||k==='./'||['./index.html','./next.css','./photo-tour.css','./hotels.js','./photo-tour.js','./software.js','./next.js','./art/coast.webp','./art/ost-map.webp','./art/heads.webp','./art/global.webp','./art/guests.webp','./art/suite.webp'].includes(k))
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const store=await caches.open(cache)
 await store.addAll(first.map(k=>new Request(k,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cache)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!paths.has(req.url)||req.headers.has('Range'))return
 e.respondWith((async()=>{
  const storage=await caches.open(cache),fallback=await storage.match(req)
  // Serve a coherent installed release; the browser updates sw.js separately.
  if(fallback)return fallback
  try{
   const res=await fetch(req)
   if(res.ok)await storage.put(req,res.clone()).catch(()=>{})
   return res
  }catch(err){if(fallback)return fallback;throw err}
 })())
})
