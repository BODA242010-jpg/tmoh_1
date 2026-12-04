// Recovery service worker: retire stale caches and never serve old assets.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const scope=self.registration.scope;
 for(const key of await caches.keys()){
  const cache=await caches.open(key);
  for(const req of await cache.keys()) if(req.url.startsWith(scope)) await cache.delete(req);
 }
 await self.clients.claim();
})()));
