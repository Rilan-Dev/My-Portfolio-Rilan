"use strict";
const $=id=>document.getElementById(id);let baseline,draft;
const status=s=>$("status").textContent=s;
function entries(){return $("collection").value==="projects"?draft.portfolio.projects:draft.blog.posts}
function display(){const options=entries().map((x,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=x.title;return o});$("entry").replaceChildren(...options);load()}
function load(){const item=entries()[Number($("entry").value)];$("editor").value=JSON.stringify(item,null,2)}
function apply(){try{const old=entries()[Number($("entry").value)],next=JSON.parse($("editor").value);if(!next||typeof next!=="object"||Array.isArray(next)||next.slug!==old.slug||typeof next.title!=="string"||!next.title.trim())throw Error("Keep the original slug and a nonempty title.");entries()[Number($("entry").value)]=next;status("Applied to local draft. Nothing has been published.");return true}catch(e){status("Draft rejected: "+e.message);return false}}
$("collection").addEventListener("change",()=>{if(draft)display()});$("entry").addEventListener("change",()=>{if(draft)load()});
$("save").addEventListener("click",()=>{if(draft)apply()});
$("export").addEventListener("click",()=>{if(!draft||!apply())return;const url=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)+"\n"],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="portfolio-draft.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status("Exported local draft. Review it through Git before publishing.")});
$("reset").addEventListener("click",()=>{if(baseline&&confirm("Discard all unsaved local draft edits?")){draft=structuredClone(baseline);display();status("Local draft reset.")}});
fetch("./data/exported-portfolio.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Snapshot unavailable");return r.json()}).then(x=>{baseline=x;draft=structuredClone(x);display();status("Published snapshot loaded into an isolated local draft.")}).catch(e=>status(e.message));


$("export-entry").addEventListener("click",()=>{if(!draft||!apply())return;const item=entries()[Number($("entry").value)];const keys=$("collection").value==="projects"?["slug","title","description","role","technologies","features","architecture","engineeringNotes","evidenceStatus"]:["slug","title","excerpt","content","category","date"];const out=Object.fromEntries(keys.filter(k=>Object.hasOwn(item,k)).map(k=>[k,item[k]]));const url=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download=item.slug+"-server-draft.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status("Exported selected public-content entry for the authenticated GitHub draft workflow.")});
