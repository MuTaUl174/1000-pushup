'use strict';
const TAG='forge-30-app-', CACHE=TAG+'1.0.0', SCOPE=self.registration.scope;
const ASSETS=['./','./index.html','./style.css?v=1.0.0','./data.js?v=1.0.0','./app.js?v=1.0.0','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'].map(p=>new URL(p,SCOPE).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('message',e=>{if(e.data==='APPLY_UPDATE') self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith(TAG)&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET'||!req.url.startsWith(SCOPE)||new URL(req.url).pathname.endsWith('/sw.js'))return;
 const full=ASSETS.includes(req.url)||req.mode==='navigate';if(!full)return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);const cached=await c.match(req.mode==='navigate'?ASSETS[0]:req);return cached||fetch(req)})());
});
