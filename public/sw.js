'use strict';
// No citizen records, API responses, uploaded documents or authenticated pages are cached.
const CACHE='formguard-offline-v7';
self.addEventListener('install',e=>{e.waitUntil((async()=>{const response=await fetch('/offline.html',{cache:'no-store',credentials:'same-origin'});if(response.ok){const c=await caches.open(CACHE);await c.put('/offline.html',response)}await self.skipWaiting()})().catch(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('formguard-offline-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 // Only top-level navigation receives a neutral offline screen; never cache live responses.
 if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/')||req.mode!=='navigate')return;
 e.respondWith(fetch(req).catch(async()=>await caches.match('/offline.html')||new Response('FormGuard needs an internet connection and a running server.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})));
});
