const ISS="https://token.actions.githubusercontent.com";
const AUD="rilan-portfolio-cms";
const WORKFLOW="Rilan-Dev/My-Portfolio-Rilan/.github/workflows/portfolio-drafts.yml@refs/heads/main";
const OWNER="65199603",REPOSITORY="1051899024";
const headers={"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex"};
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers});
function bytes(s){if(!/^[A-Za-z0-9_-]+$/.test(s))throw Error("encoding");return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),x=>x.charCodeAt(0))}
const decode=s=>JSON.parse(new TextDecoder().decode(bytes(s)));
let cache={expires:0,keys:[]};
export async function authenticate(token,{now=Date.now()/1000,fetchKeys=async()=>{
 if(cache.expires>Date.now())return cache.keys;
 const res=await fetch(ISS+"/.well-known/jwks",{redirect:"error"});if(!res.ok)throw Error("JWKS unavailable");const j=await res.json();cache={expires:Date.now()+300000,keys:j.keys};return j.keys;
}}={}){
 try{
  if(typeof token!=="string"||token.length>12000)return false;
  const parts=token.split(".");if(parts.length!==3)return false;
  const [h,p,s]=parts,head=decode(h),claim=decode(p);
  if(head.alg!=="RS256"||typeof head.kid!=="string"||claim.iss!==ISS||claim.aud!==AUD||String(claim.repository_id)!==REPOSITORY||String(claim.repository_owner_id)!==OWNER||String(claim.actor_id)!==OWNER||claim.workflow_ref!==WORKFLOW||claim.ref!=="refs/heads/main"||claim.event_name!=="workflow_dispatch")return false;
  if(![claim.exp,claim.iat,claim.nbf].every(Number.isFinite)||claim.exp<=now||claim.nbf>now+30||claim.iat>now+30||claim.exp-claim.iat>600||claim.iat<now-600)return false;
  const jwk=(await fetchKeys()).find(k=>k.kid===head.kid&&k.kty==="RSA"&&(!k.alg||k.alg==="RS256")&&(!k.use||k.use==="sig"));if(!jwk)return false;
  const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
  return await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,bytes(s),new TextEncoder().encode(h+"."+p));
 }catch{return false}
}
async function read(request,max=20000){let total=0,parts=[];const reader=request.body?.getReader();if(!reader)throw Error("body");try{while(true){const {value,done}=await reader.read();if(done)break;total+=value.length;if(total>max){await reader.cancel();throw Error("oversize")}parts.push(value)}}finally{reader.releaseLock()}const out=new Uint8Array(total);let n=0;for(const p of parts){out.set(p,n);n+=p.length}return JSON.parse(new TextDecoder().decode(out))}
const fields={projects:new Set(["slug","title","description","role","technologies","features","architecture","engineeringNotes","evidenceStatus"]),posts:new Set(["slug","title","excerpt","content","category","date"])};
export function validDraft(collection,slug,d){
 if(!fields[collection]||!d||typeof d!=="object"||Array.isArray(d)||d.slug!==slug||typeof d.title!=="string"||!d.title.trim()||d.title.length>180)return false;
 if(Object.keys(d).some(k=>!fields[collection].has(k)))return false;
 const string=(x,max=10000)=>typeof x==="string"&&x.trim()&&x.length<=max&&!/-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{24,}/.test(x);
 if(collection==="posts"){return string(d.excerpt,1000)&&string(d.content)&&string(d.category,100)&&/^\d{4}-\d{2}-\d{2}$/.test(d.date)}
 const array=x=>Array.isArray(x)&&x.length>0&&x.length<=30&&x.every(y=>string(y,500));
 return string(d.description,3000)&&string(d.role,500)&&array(d.technologies)&&array(d.features)&&array(d.architecture)&&Array.isArray(d.engineeringNotes)&&d.engineeringNotes.length>0&&d.engineeringNotes.length<=8&&d.engineeringNotes.every(x=>x&&Object.keys(x).length===2&&string(x.title,100)&&string(x.text,3000))&&(!("evidenceStatus" in d)||string(d.evidenceStatus,1000));
}
