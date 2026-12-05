import type {Route} from "./routes";
const key="portfolio-performance-opt-in";
const hosts=new Set(["https://portfolio.mohammedrilan-ksa.workers.dev","https://my-portfolio-rilan2025.web.app","https://rilan-vite-portfolio.vercel.app"]);
export function privacySignal(){const n=navigator as Navigator&{globalPrivacyControl?:boolean};return n.globalPrivacyControl===true||n.doNotTrack==="1"||n.doNotTrack==="yes"||(window as Window&{doNotTrack?:string}).doNotTrack==="1"}
export function consent(){try{return !privacySignal()&&localStorage.getItem(key)==="yes"}catch{return false}}
export function setConsent(enabled:boolean){try{if(enabled&&privacySignal())return false;localStorage.setItem(key,enabled?"yes":"no");return true}catch{return false}}
export function collect(route:Route){
 if(import.meta.env.DEV||!hosts.has(location.origin)||route.private||!consent())return;
 const category=({home:"home",hire:"recruiter",work:"directory",notes:"directory",project:"project",article:"article",resume:"resume",cv:"resume"} as Record<string,string>)[route.kind];
 if(!category)return;
 const send=()=>{if(!consent()||!navigator.onLine)return;
 const metrics:Record<string,number>={};
 const nav=performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming|undefined;
 const paint=performance.getEntriesByName("first-contentful-paint","paint")[0];
 if(nav&&nav.responseStart>0&&nav.responseStart<=30000)metrics.ttfb=Math.round(nav.responseStart/100)*100;
 if(paint&&paint.startTime<=60000)metrics.fcp=Math.round(paint.startTime/100)*100;
 if(!Object.keys(metrics).length)return;
 void fetch("https://rilan-portfolio-backend.vercel.app/api/portfolio?op=rum",{method:"POST",mode:"cors",credentials:"omit",referrerPolicy:"no-referrer",headers:{"Content-Type":"application/json"},body:JSON.stringify({category:route.lang==="ar"?"arabic":category,metrics,consent:true}),keepalive:true}).catch(()=>{});
 };
 if(document.readyState==="complete")setTimeout(send,0);else window.addEventListener("load",()=>setTimeout(send,0),{once:true});
}
