const name43='rw43-79dd3e1017cd02',assets43=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(name43).then(a=>a.addAll(assets43.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('rw43-')&&k!==name43).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!assets43.some(f=>new URL(f,self.registration.scope).href===e.request.url))return;e.respondWith(caches.open(name43).then(async a=>(await a.match(e.request))||fetch(e.request)))})
