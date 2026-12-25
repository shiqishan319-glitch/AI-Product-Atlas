// The build manifest is injected by scripts/build_pages.py. Caches stay under this project's scope.
const prefix='atlas:'+self.registration.scope
const core=prefix+':'+build.version
const media=prefix+':pictures'
const urlFor=name=>new URL(name,self.registration.scope).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(core)
 await cache.addAll(build.files.map(file=>new Request(urlFor(file),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys()){
   if(name.startsWith(prefix+':')&&name!==core&&name!==media)await caches.delete(name)
 }
 await clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 const path=new URL(req.url).pathname.slice(new URL(self.registration.scope).pathname.length)
 const key=urlFor(path||'index.html')
 if(path.startsWith('assets/images/')){
   event.respondWith((async()=>{
     const cache=await caches.open(media)
     const hit=await cache.match(key)
     if(hit)return hit
     const response=await fetch(req)
     if(response.ok)await cache.put(key,response.clone()).catch(()=>{})
     return response
   })())
 }else if(!path.endsWith('.pdf')){
   event.respondWith(caches.open(core).then(async cache=>(await cache.match(key))||fetch(req)))
 }
})
