import {cms} from "./cms.mjs";
export {PortfolioDrafts} from "./cms.mjs";
const categories=new Set(["home","recruiter","project","article","resume","arabic","directory"]);
const metrics=["ttfb","fcp","lcp","cls"],limits={ttfb:30000,fcp:60000,lcp:60000,cls:5000};
const reply=(status,body)=>new Response(body===undefined?null:JSON.stringify(body),{status,headers:{"Cache-Control":"no-store","Content-Type":"application/json","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex"}});
async function readJson(request,max=2048){
 const reader=request.body?.getReader();if(!reader)throw Error("empty");
 let size=0;const chunks=[];try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error("oversize")}chunks.push(value)}}finally{reader.releaseLock()}
 const all=new Uint8Array(size);let offset=0;for(const c of chunks){all.set(c,offset);offset+=c.length}return JSON.parse(new TextDecoder().decode(all));
}
export async function ingest(request,env){
 if(request.method!=="POST")return reply(405,{error:"POST required"});
 const u=new URL(request.url);if(request.headers.get("Origin")!==u.origin)return reply(403,{error:"Origin rejected"});
 if(!/^application\/json(?:;|$)/i.test(request.headers.get("Content-Type")||""))return reply(415,{error:"JSON required"});
 if(request.headers.get("Sec-GPC")==="1"||request.headers.get("DNT")==="1")return reply(204);
 if(!env.PORTFOLIO_ANALYTICS)return reply(503,{error:"Analytics unavailable"});
 let d;try{d=await readJson(request)}catch{return reply(400,{error:"Invalid payload"})}
 if(!d||typeof d!=="object"||Array.isArray(d)||Object.keys(d).some(k=>!["category","metrics","consent"].includes(k))||d.consent!==true||!categories.has(d.category)||!d.metrics||typeof d.metrics!=="object"||Array.isArray(d.metrics))return reply(400,{error:"Invalid event"});
 for(const [k,v] of Object.entries(d.metrics))if(!metrics.includes(k)||typeof v!=="number"||!Number.isFinite(v)||v<0||v>limits[k])return reply(400,{error:"Invalid metric"});
 const mode=u.hostname==="portfolio.mohammedrilan-ksa.workers.dev"?"production":"preview";
 const vals=metrics.map(k=>d.metrics[k]===undefined?-1:Math.round(d.metrics[k]/(k==="cls"?10:100))*(k==="cls"?10:100));
 try{env.PORTFOLIO_ANALYTICS.writeDataPoint({indexes:[mode+":"+d.category],blobs:[mode,d.category],doubles:[1,...vals]});return reply(204)}catch{return reply(503,{error:"Analytics unavailable"})}
}
export default {async fetch(request,env){const u=new URL(request.url);if(u.pathname==="/api/rum")return ingest(request,env);if(u.pathname.startsWith("/api/cms/"))return cms(request,env);if(u.pathname.startsWith("/api/"))return reply(404,{error:"Not found"});return env.ASSETS.fetch(request)}};
