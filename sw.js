const nameCache='lens-static-v5:'+new URL('./',self.location).pathname,home=new URL('./',self.location).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const res=await fetch(home,{cache:'no-store',credentials:'same-origin'});
 if(!res.ok||res.redirected||!(await res.clone().text()).includes('lens-shell-v5'))throw Error('Uygulama alınamadı');
 const c=await caches.open(nameCache);
 await c.put(home,res);
 await Promise.allSettled(['manifest.webmanifest','lens.svg'].map(x=>c.add(x)));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 const path=u.pathname.slice(new URL(home).pathname.length);
 if(!u.pathname.startsWith(new URL(home).pathname))return;
 const page=e.request.mode==='navigate'&&['','index.html'].includes(path);
 if(!page&&!['manifest.webmanifest','lens.svg'].includes(path))return;
 e.respondWith((async()=>{
 const c=await caches.open(nameCache),cached=await c.match(page?home:e.request);
 try{return await fetch(e.request,{signal:AbortSignal.timeout(3500)})}
 catch(err){if(cached)return cached;throw err}
 })())
});
