import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {serve} from "../backend/lib/service.mjs";
import {entries} from "../backend/lib/entries.mjs";
const base="https://backend.example.invalid/api/portfolio";
const origin="https://portfolio.mohammedrilan-ksa.workers.dev";
function req(op,{method="GET",token,body,headers={},query=""}={}){
 return new Request(base+"?op="+op+query,{method,headers:{...(token?{Authorization:"Bearer "+token}:{}),...(body?{"Content-Type":"application/json"}:{}),...headers},...(body?{body:JSON.stringify(body)}:{})})
}
const db={health:async()=>true,probe:async()=>true,metrics:async()=>[],read:async()=>({revision:0,draft:null}),save:async(c,s,r,d)=>({saved:true,revision:r+1,draft:d}),rum:async()=>true};
const auth={verify:async token=>token==="owner",rumEnabled:true};
const draft={slug:"provider-adapters",title:"Test title",excerpt:"Test excerpt",content:"Public draft",category:"AI",date:"2026-12-04"};
const target="&collection=posts&slug=provider-adapters";
test("backend entries match public snapshot",()=>{const j=JSON.parse(fs.readFileSync("data/exported-portfolio.json"));assert.deepEqual(entries.projects,j.portfolio.projects.map(x=>x.slug));assert.deepEqual(entries.posts,j.blog.posts.map(x=>x.slug))});
test("health fails closed without storage",async()=>{assert.equal((await serve(req("health"),db,auth)).status,200);assert.equal((await serve(req("health"),{health:async()=>{throw Error()}},auth)).status,503)});
test("protected operations reject absent and invalid tokens",async()=>{for(const op of ["read","save","probe","metrics"])for(const token of [undefined,"stranger"])assert.equal((await serve(req(op,{token}),db,auth)).status,401)});
test("draft read/save preserves slug, checks revision and rejects unknown entries",async()=>{assert.equal((await serve(req("read",{token:"owner",query:target}),db,auth)).status,200);assert.equal((await serve(req("read",{token:"owner",query:"&collection=posts&slug=unknown"}),db,auth)).status,404);const r=req("save",{method:"PUT",token:"owner",query:target,body:{expectedRevision:0,draft}});assert.equal((await(await serve(r,db,auth)).json()).revision,1);assert.equal((await serve(req("save",{method:"PUT",token:"owner",query:target,body:{expectedRevision:0,draft}}),{...db,save:async()=>({saved:false,revision:1})},auth)).status,409);assert.equal((await serve(req("save",{method:"PUT",token:"owner",query:target,body:{expectedRevision:-1,draft}}),db,auth)).status,400)});
test("consent, origin, bounds, privacy and telemetry rate cap",async()=>{const event={consent:true,category:"project",metrics:{ttfb:173,lcp:1234,cls:23}};const make=(body=event,headers={Origin:origin})=>req("rum",{method:"POST",body,headers});let saved;const sink={...db,rum:async(c,m)=>{saved={c,m};return true}};const r=await serve(make(),sink,auth);assert.equal(r.status,204);assert.equal(r.headers.get("Access-Control-Allow-Origin"),origin);assert.deepEqual(saved,{c:"project",m:{ttfb:200,lcp:1200,cls:20}});assert.equal((await serve(make(event,{Origin:"https://other.invalid"}),sink,auth)).status,403);assert.equal((await serve(make({...event,consent:false}),sink,auth)).status,400);assert.equal((await serve(make({...event,metrics:{lcp:999999}}),sink,auth)).status,400);saved=null;assert.equal((await serve(make(event,{Origin:origin,"Sec-GPC":"1"}),sink,auth)).status,204);assert.equal(saved,null);assert.equal((await serve(make(),sink,{...auth,rumEnabled:false})).status,503);assert.equal((await serve(make(),{...db,rum:async()=>false},auth)).status,429)});

test("backend authentication matches the reviewed Worker implementation",()=>{const worker=fs.readFileSync("worker/cms.mjs","utf8");assert.equal(fs.readFileSync("backend/lib/auth.mjs","utf8"),worker.slice(0,worker.indexOf("export async function cms(")))});

test("all production origins, empty payload and privacy override",async()=>{
 const event={consent:true,category:"home",metrics:{ttfb:123}},writes=[];
 const sink={...db,rum:async(c,m)=>{writes.push([c,m]);return true}};
 for(const host of [origin,"https://my-portfolio-rilan2025.web.app","https://rilan-vite-portfolio.vercel.app"]){
  const pre=await serve(req("rum",{method:"OPTIONS",headers:{Origin:host}}),sink,auth);
  assert.equal(pre.status,204);assert.equal(pre.headers.get("Access-Control-Allow-Origin"),host);
  assert.equal((await serve(req("rum",{method:"POST",headers:{Origin:host},body:event}),sink,auth)).status,204);
 }
 assert.equal(writes.length,3);
 assert.equal((await serve(req("rum",{method:"POST",headers:{Origin:origin},body:{...event,metrics:{}}}),sink,auth)).status,400);
 assert.equal((await serve(req("rum",{method:"POST",headers:{Origin:origin,DNT:"1"},body:event}),sink,auth)).status,204);
 assert.equal(writes.length,3);
});

test("synthetic probe is authenticated and independent of public consent",async()=>{
 const writes=[],sink={...db,rum:async(c,m)=>{writes.push([c,m]);return true}};
 assert.equal((await serve(req("rum-probe",{method:"POST"}),sink,auth)).status,401);
 assert.equal((await serve(req("rum-probe",{method:"GET",token:"owner"}),sink,auth)).status,405);
 const res=await serve(req("rum-probe",{method:"POST",token:"owner"}),sink,{...auth,rumEnabled:false});
 assert.deepEqual(await res.json(),{authenticated:true,synthetic:true,persistence:true});assert.deepEqual(writes,[["synthetic",{ttfb:100,fcp:200}]]);
 assert.equal((await serve(req("rum",{method:"POST",headers:{Origin:origin},body:{consent:true,category:"synthetic",metrics:{ttfb:100}}}),sink,auth)).status,400);
});
