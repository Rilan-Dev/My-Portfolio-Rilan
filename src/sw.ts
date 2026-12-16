/// <reference lib="webworker" />
declare const __OFFLINE_MANIFEST__:{version:string;pages:string[];assets:string[]};
const sw=self as unknown as ServiceWorkerGlobalScope,manifest=__OFFLINE_MANIFEST__,key="rilan-public-"+manifest.version;
function normalize(path:string){const p=path.replace(/\/index\.html$/,"/").replace(/\.html$/,"");return p==="/ar"?"/ar/":/^(\/ar)?\/(work|notes)$/.test(p)?p+"/":p}
const pages=new Set(manifest.pages),assets=new Set(manifest.assets);
sw.addEventListener("install",event=>event.waitUntil((async()=>{const cache=await caches.open(key);const all=[...manifest.pages,...manifest.assets];for(let i=0;i<all.length;i+=8)await Promise.all(all.slice(i,i+8).map(async p=>{const res=await fetch(p,{cache:"reload"});if(!res.ok||res.type==="opaque"||new URL(res.url).origin!==sw.location.origin)throw Error("Precache failed: "+p);await cache.put(p,res)}));await sw.skipWaiting()})()));
sw.addEventListener("activate",event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("rilan-public-")&&k!==key)await caches.delete(k);await sw.clients.claim()})()));
sw.addEventListener("fetch",event=>{const req=event.request,u=new URL(req.url);if(req.method!=="GET"||u.origin!==sw.location.origin)return;const p=normalize(u.pathname);if(u.search){const allowed=new Set(["category","q","access","sort"]);if(req.mode!=="navigate"||(p!=="/work/"&&p!=="/ar/work/")||!Array.from(u.searchParams.keys()).every(k=>allowed.has(k)))return;}if(!pages.has(p)&&!assets.has(p))return;event.respondWith((async()=>{if(assets.has(p)){const saved=await caches.match(p,{cacheName:key});if(saved)return saved}try{return await fetch(req)}catch{return await caches.match(p,{cacheName:key})||Response.error()}})())});
export {};
