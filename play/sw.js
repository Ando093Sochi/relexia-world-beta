// Scope cache ownership to this preview. No bulk download of the legacy 3D world.
const prefix='rw-graphics-mobile57-'+self.registration.scope+'-',cache=prefix+'65.9-social-r4-story69-premium-a1'
const assets=["./art/concern69.webp","./art/places69.webp","./art/faces69.webp","./art/moods69.webp","./art/hair69.webp","./art/locals69.webp","./art/scenes69.webp","./art/estate682.webp","./art/interior682.webp","./art/tools682.webp","./art/riviera682.webp","./art/motors682.webp","./inside68.css", "./avatar68.js", "./inside68.js", "./art/life68.webp", "./art/room68.webp", "./art/activities68.webp","./","./CREDIT.md","./LICENSE-Babylon.txt","./art.webp","./babylon.js","./casual2_male.glb","./casual3_female.glb","./chef_female.glb","./finishes.webp","./guides.glb","./host.glb","./hotelkit.glb","./hotels.js","./icon-192.png","./icon-512.png","./index.html","./lexi.glb","./loaders.js","./lounge.glb","./manifest.webmanifest","./map-data.js","./map.html","./marina.glb","./mesh-head-expressive.glb","./mesh-head-painted.glb","./mesh-head.glb","./mobile-release.json","./next.css","./next.js","./old_classy_male.glb","./photo-tour.css","./photo-tour.js","./quarter0.glb","./quarter1.glb","./quarter2.glb","./quarter3.glb","./regions.webp","./release.json","./relex.glb","./resort.js","./ritsa-photo.glb","./skyline.glb","./sochi.webp","./software.js","./suit_female.glb","./suit_male.glb","./tailors.jpg","./worker_male.glb","./art/bay.webp","./art/coast.webp","./art/cruise.webp","./art/dev-growth.webp","./art/dev-hotels.webp","./art/dev-land.webp","./art/global.webp","./art/guests.webp","./art/heads.webp","./art/hero-portraits.webp","./art/hero-portraits-hd.webp","./art/lazur.webp","./art/ost-amen.webp","./art/ost-golf.webp","./art/ost-map.webp","./art/ost-overview.webp","./art/ost-terrace.webp","./art/ost-wings.webp","./art/paraiso.webp","./art/suite.webp","./map-media/adler-background.webp","./map-media/arli-ref.webp","./map-media/arli-sprite.webp","./map-media/center-background.webp","./map-media/cruise-sprite.webp","./map-media/global-ref.webp","./map-media/global-sprite.webp","./map-media/lazur-sprite.webp","./map-media/nairi-sprite.webp","./map-media/paraiso-sprite.webp","./map-media/region-background.webp","./map-media/ritsa-ref.webp","./map-media/ritsa-sprite.webp","./photos/corridor.webp","./photos/deluxe.webp","./photos/floor1.webp","./photos/floor2.webp","./photos/floor3.webp","./photos/floor4.webp","./photos/floor5.webp","./photos/front.webp","./photos/hall.webp","./photos/mansard.webp","./photos/pc.webp","./photos/side.webp","./photos/standard.webp"]
const paths=new Set(assets.map(k=>new URL(k,self.registration.scope).href))
const first=assets.filter(k=>["./inside68.css", "./avatar68.js", "./inside68.js", "./babylon.js"].includes(k)||k.startsWith('./art/')||k.startsWith('./photos/')||['./mobile-release.json','./manifest.webmanifest','./icon-192.png','./icon-512.png','./art.webp','./regions.webp','./finishes.webp','./sochi.webp','./tailors.jpg'].includes(k)||k==='./'||['./index.html','./next.css','./photo-tour.css','./hotels.js','./photo-tour.js','./software.js','./next.js','./art/coast.webp','./art/ost-map.webp','./art/heads.webp','./art/global.webp','./art/guests.webp','./art/suite.webp'].includes(k))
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
