const prefix='streitfighter-',cacheName=prefix+'4'
const files=['./','./Streitfighter.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable.png']
const urls=files.map(file=>new URL(file,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 url.hash='';url.search=''
 if(event.request.method!=='GET'||!urls.includes(url.href))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const saved=await cache.match(url.href)
  if(saved&&event.request.mode!=='navigate')return saved
  try{
   const response=await fetch(event.request)
   if(!response.ok)return saved||response
   await cache.put(url.href,response.clone()).catch(()=>{})
   return response
  }catch(error){if(saved)return saved;throw error}
 })())
})
