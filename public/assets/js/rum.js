(()=>{"use strict";
const PREF="portfolio-performance-opt-in";
const supported=location.hostname==="portfolio.mohammedrilan-ksa.workers.dev"||location.hostname.endsWith("-portfolio.mohammedrilan-ksa.workers.dev");
function enabled(){try{return supported&&navigator.globalPrivacyControl!==true&&navigator.doNotTrack!=="1"&&localStorage.getItem(PREF)==="yes"}catch{return false}}
function category(){const p=location.pathname.replace(/\.html$/,"");if(p==="/ar"||p.startsWith("/ar/"))return "arabic";if(/^\/work\/[^/]+$/.test(p)&&p!=="/work/index")return "project";if(/^\/notes\/[^/]+$/.test(p)&&p!=="/notes/index")return "article";if(/^\/(work|notes)(\/|$)/.test(p))return "directory";if(/^\/(cv|resume)/.test(p))return "resume";if(p==="/hire")return "recruiter";if(p==="/"||p==="/index")return "home";return null}
const c=category();let lcp,cls=0,clsSupported=false,sent=false;const observers=[];
if(c&&enabled()&&typeof PerformanceObserver!=="undefined"){
 try{const o=new PerformanceObserver(list=>{for(const e of list.getEntries())lcp=e.startTime});o.observe({type:"largest-contentful-paint",buffered:true});observers.push(o)}catch{}
 try{const o=new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)cls+=e.value});o.observe({type:"layout-shift",buffered:true});observers.push(o);clsSupported=true}catch{}
}
function send(){if(sent||!c||!enabled())return;sent=true;for(const o of observers)o.disconnect();const n=performance.getEntriesByType("navigation")[0],f=performance.getEntriesByName("first-contentful-paint")[0];const metrics={};if(n&&n.responseStart>0)metrics.ttfb=Math.min(30000,n.responseStart);if(f)metrics.fcp=Math.min(60000,f.startTime);if(Number.isFinite(lcp))metrics.lcp=Math.min(60000,lcp);if(clsSupported)metrics.cls=Math.min(5000,Math.round(cls*1000));fetch("/api/rum",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({consent:true,category:c,metrics}),keepalive:true,credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer"}).catch(()=>{})}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")send()});addEventListener("pagehide",send,{once:true});
})();
