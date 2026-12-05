import {authenticate,validDraft} from "./auth.mjs";
import {entries} from "./entries.mjs";
const origins=new Set(["https://portfolio.mohammedrilan-ksa.workers.dev","https://my-portfolio-rilan2025.web.app","https://rilan-vite-portfolio.vercel.app"]);
const caps={ttfb:30000,fcp:60000,lcp:60000,cls:5000},categories=new Set(["home","recruiter","project","article","resume","arabic","directory"]);
export async function serve(req,db,{verify=authenticate,rumEnabled=false}={}){
 const u=new URL(req.url),op=u.searchParams.get("op"),origin=req.headers.get("Origin");
 const cors=op==="rum"&&origins.has(origin)?{"Access-Control-Allow-Origin":origin,"Vary":"Origin","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type"}:{};
 const reply=(status,value)=>new Response(value===undefined?null:JSON.stringify(value),{status,headers:{"Cache-Control":"no-store","Content-Type":"application/json","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex",...cors}});
 async function parse(max){
  if(!/^application\/json(?:;|$)/i.test(req.headers.get("Content-Type")||""))throw Error("JSON");
  const reader=req.body?.getReader();if(!reader)throw Error("body");
  let n=0,chunks=[];try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>max){await reader.cancel();throw Error("size")}chunks.push(value)}}finally{reader.releaseLock()}
  const b=new Uint8Array(n);let pos=0;for(const c of chunks){b.set(c,pos);pos+=c.length}return JSON.parse(new TextDecoder().decode(b))
 }
 try{
  if(op==="health"&&req.method==="GET")return await db.health()?reply(200,{ready:true,analytics:rumEnabled}):reply(503,{ready:false});
  if(op==="rum"){
   if(!origins.has(origin))return reply(403,{error:"Origin rejected"});
   if(req.method==="OPTIONS")return reply(204);
   if(req.method!=="POST")return reply(405,{error:"Method"});
   if(req.headers.get("Sec-GPC")==="1"||req.headers.get("DNT")==="1")return reply(204);
   if(!rumEnabled)return reply(503,{error:"Analytics disabled"});
   let d;try{d=await parse(2048)}catch{return reply(400,{error:"Invalid payload"})}
   if(!d||typeof d!=="object"||Array.isArray(d)||Object.keys(d).some(k=>!["category","metrics","consent"].includes(k))||d.consent!==true||!categories.has(d.category)||!d.metrics||typeof d.metrics!=="object"||Array.isArray(d.metrics)||Object.keys(d.metrics).length===0)return reply(400,{error:"Invalid event"});
   const m={};for(const [k,v] of Object.entries(d.metrics)){if(!Object.hasOwn(caps,k)||typeof v!=="number"||!Number.isFinite(v)||v<0||v>caps[k])return reply(400,{error:"Invalid metric"});const quantum=k==="cls"?10:100;m[k]=Math.round(v/quantum)*quantum}
   return await db.rum(d.category,m)?reply(204):reply(429,{error:"Daily category limit"});
  }
  if(!["probe","read","save","metrics","rum-probe"].includes(op))return reply(404,{error:"Not found"});
  const token=req.headers.get("Authorization")||"";if(!token.startsWith("Bearer ")||!await verify(token.slice(7)))return reply(401,{error:"Unauthorized"});
  if(req.method!==(op==="save"?"PUT":op==="rum-probe"?"POST":"GET"))return reply(405,{error:"Method"});
  if(op==="probe")return await db.probe()?reply(200,{authenticated:true,persistence:true}):reply(503,{error:"Probe failed"});
  if(op==="metrics")return reply(200,{days:7,categories:await db.metrics()});
  if(op==="rum-probe")return await db.rum("synthetic",{ttfb:100,fcp:200})?reply(200,{authenticated:true,synthetic:true,persistence:true}):reply(429,{error:"Synthetic category limit"});
  const collection=u.searchParams.get("collection"),slug=u.searchParams.get("slug");
  if(!Object.hasOwn(entries,collection)||!entries[collection].includes(slug))return reply(404,{error:"Unknown entry"});
  if(op==="read")return reply(200,await db.read(collection,slug));
  let d;try{d=await parse(20000)}catch{return reply(400,{error:"Invalid payload"})}
  if(!d||!Number.isInteger(d.expectedRevision)||d.expectedRevision<0||!validDraft(collection,slug,d.draft))return reply(400,{error:"Invalid draft or revision"});
  const r=await db.save(collection,slug,d.expectedRevision,d.draft);return r.saved?reply(200,{revision:r.revision,draft:r.draft,updatedAt:r.updatedAt}):reply(409,{error:"Revision conflict",revision:r.revision});
 }catch{return reply(503,{error:"Backend unavailable"})}
}
