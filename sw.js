'use strict';
const CACHE='pushup-v4', ROOT=self.registration.scope, URLS=['./','./index.html','./manifest.json','./icon.svg'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(URLS.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('pushup-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);u.search='';u.hash='';
 if(r.method!=='GET'||!URLS.includes(u.href))return; // Don't serve the challenge to FORGE.
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{
   const fresh=await fetch(r,{cache:'no-store'});
   if(fresh.ok)try{await c.put(u.href,fresh.clone());if(URLS.slice(0,2).includes(u.href))await c.put(u.href===URLS[0]?URLS[1]:URLS[0],fresh.clone())}catch{}
   if(fresh.status<500)return fresh;
  }catch{}
  return await c.match(u.href)||Response.error();
 })());
});
