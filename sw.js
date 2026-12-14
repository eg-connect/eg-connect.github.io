'use strict';
// Cache the public demonstration shell only. Never cache API calls, work files or deep-link query strings.
const storeName='eg-connect-sample-v3';
const shell=new URL('/',self.location.origin).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const r=await fetch(shell,{cache:'reload',credentials:'omit',redirect:'error'});
 if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))throw Error('No sample app available');
 if(!(await r.clone().text()).includes('data-eg-sample="v3"'))throw Error('Invalid sample');
 await (await caches.open(storeName)).put(shell,r);
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('eg-connect-sample-')&&key!==storeName)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.mode!=='navigate'||r.method!=='GET'||u.origin!==self.location.origin||!['/','/index.html'].includes(u.pathname)||u.search)return;
 e.respondWith((async()=>{
  try{
   const live=await fetch(r,{cache:'no-cache'});
   if(live.ok&&live.headers.get('content-type')?.includes('text/html')&&(await live.clone().text()).includes('data-eg-sample="v3"')){
    try{await (await caches.open(storeName)).put(shell,live.clone())}catch{}
   }
   return live
  }catch{
   return (await caches.match(shell,{cacheName:storeName}))||new Response('Sample app unavailable. Reconnect and reload.',{status:503})
  }
 })())
})

