const CACHE="pragati-assets-v1";
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{let u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==self.location.origin||!u.pathname.startsWith("/media/")&&!["/icon.svg","/manifest.webmanifest"].includes(u.pathname))return;e.respondWith(caches.open(CACHE).then(async c=>{let m=await c.match(e.request);if(m)return m;let r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}))});
