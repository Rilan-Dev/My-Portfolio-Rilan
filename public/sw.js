importScripts("/offline-release.js");
const CACHE=self.PORTFOLIO_CACHE;
const STATIC="/assets/css/static-portfolio.css";
const ROOTS=["/hire.html","/work/index.html","/notes/index.html","/resume-ats.html","/offline.html","/ar/index.html","/ar/work/index.html","/ar/notes/index.html",...["ai","fullstack","devops","mobile"].map(x=>"/cv/"+x+".html")];
function alias(path){return path.replace(/index[.]html$/,"").replace(/[.]html$/,"");}
function allowed(path){return ROOTS.includes(path)||ROOTS.map(alias).includes(path)||/^\/(?:ar\/)?(work|notes)\/[a-z0-9-]+(?:\.html)?$/.test(path)||path===STATIC||/^\/assets\/images\/(covers|optimized)\/[a-z0-9_.-]+$/i.test(path);}
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 const r=await fetch("/data/exported-portfolio.json",{cache:"no-store"});
 if(!r.ok)throw Error("Public snapshot unavailable");
 const d=await r.json();
 const pages=[...ROOTS,...d.portfolio.projects.map(x=>"/work/"+x.slug+".html"),...d.blog.posts.map(x=>"/notes/"+x.slug+".html"),...d.portfolio.projects.map(x=>"/ar/work/"+x.slug+".html"),...d.blog.posts.map(x=>"/ar/notes/"+x.slug+".html")];
 const assets=[STATIC,...new Set([...d.portfolio.projects,...d.blog.posts].map(x=>String(x.image).replace(/^\./,"")).filter(allowed))];
 for(const group of [pages,assets])for(let i=0;i<group.length;i+=8)await Promise.all(group.slice(i,i+8).map(async path=>{
  const response=await fetch(path,{cache:"reload"});
  if(!response.ok||response.type==="opaque")throw Error("Failed to cache "+path);
  await c.put(path,response.clone());
  if(group===pages&&alias(path)!==path)await c.put(alias(path),response.clone());
 }));
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("rilan-public-")&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("fetch",event=>{
 const request=event.request,u=new URL(request.url);
 if(request.method!=="GET"||u.origin!==location.origin||!allowed(u.pathname))return;
 if(u.search && u.pathname!==STATIC)return;
 event.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{const response=await fetch(request);if(response.ok&&response.type!=="opaque")await c.put(u.pathname,response.clone());return response;}
  catch{const cached=await c.match(u.pathname);if(cached)return cached;return request.mode==="navigate"?(await c.match("/offline.html"))||Response.error():Response.error();}
 })());
});

