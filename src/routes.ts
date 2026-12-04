import {matchRoutes} from "react-router-dom";
import {articles,projects,roles,projectIn,articleIn,type Locale} from "./content/data";
const table=[{path:"/",id:"home"},{path:"/hire",id:"hire"},{path:"/resume",id:"resume"},{path:"/resume-ats",id:"cv"},{path:"/cv/:id",id:"cv"},{path:"/work",id:"work"},{path:"/work/:slug",id:"project"},{path:"/notes",id:"notes"},{path:"/notes/:slug",id:"article"},{path:"/contact",id:"contact"},{path:"/privacy",id:"privacy"},{path:"/admin",id:"admin"},{path:"/login",id:"login"},{path:"/offline",id:"offline"},{path:"*",id:"notfound"}];
export function href(path:string,lang:Locale){return lang==="ar"?"/ar"+path:path}
export function resolveRoute(pathname:string,search=""){
 let path=pathname.replace(/\/index\.html$/,"/").replace(/\.html$/,"").replace(/\/+$/,"")||"/";
 const lang:Locale=path==="/ar"||path.startsWith("/ar/")?"ar":"en";
 if(lang==="ar")path=path.slice(3)||"/";
 const q=new URLSearchParams(search);
 if(path==="/project-detail"){
  const id=q.get("id"),slug=q.get("slug")||(id!==null&&/^\d+$/.test(id)?projects[Number(id)]?.slug:null);
  path=slug?"/work/"+slug:"/work";
 }
 if(path==="/blog")path=q.get("slug")?"/notes/"+q.get("slug"):"/notes";
 const match=matchRoutes(table,path)?.at(-1);
 let kind=match?.route.id||"notfound";
 const slug=match?.params.slug||"",id=match?.params.id||"general";
 const project=projects.find(x=>x.slug===slug),article=articles.find(x=>x.slug===slug),role=roles.find(x=>x.id===id);
 if((kind==="project"&&!project)||(kind==="article"&&!article)||(kind==="cv"&&id!=="general"&&!role))kind="notfound";
 const canonical=href(path==="/"?"/":path+(kind==="work"||kind==="notes"?"/":""),lang);
 return {lang,path,kind,slug,id,project,article,role,canonical,private:["admin","login","offline","notfound"].includes(kind)};
}
export type Route=ReturnType<typeof resolveRoute>;
export function metadata(r:Route){
 const a=r.lang==="ar",p=r.project&&projectIn(r.project,r.lang),n=r.article&&articleIn(r.article,r.lang);
 const labels:Record<string,string>={home:a?"مهندس البرمجيات والذكاء الاصطناعي":"Full-Stack & AI Engineer · Dubai",hire:a?"نظرة عامة للتوظيف":"Recruiter overview",work:a?"المشاريع":"Project directory",notes:a?"المقالات التقنية":"Technical articles",resume:a?"السيرة المهنية":"Professional resume",cv:r.role?(a?r.role.ar:r.role.title):(a?"السيرة الذاتية":"ATS-friendly CV"),contact:a?"التواصل":"Contact",privacy:a?"الخصوصية":"Privacy",admin:a?"مساحة المسودات":"Draft workspace",login:a?"الإدارة":"Administration",offline:a?"دون اتصال":"Offline",notfound:a?"الصفحة غير موجودة":"Page not found"};
 return {title:(p?.title||n?.title||labels[r.kind]||labels.notfound)+" | Mohammed Rilan J",description:p?.description||n?.excerpt||(a?"مهندس برمجيات وذكاء اصطناعي في دبي. مشاريع تقنية ومقالات وسيرة مهنية.":"Dubai-based full-stack and AI engineer: documented projects, technical articles and professional experience."),image:(p?.image||n?.image||"./assets/images/optimized/rilan-avator.webp").slice(1),canonical:r.canonical,noindex:r.private};
}
export function pagePaths(){
 const base=["/","/hire","/resume","/resume-ats","/work/","/notes/","/contact","/privacy",...roles.map(r=>"/cv/"+r.id),...projects.map(p=>"/work/"+p.slug),...articles.map(p=>"/notes/"+p.slug)];
 return [...base,...base.map(p=>href(p,"ar")),"/admin","/login","/offline","/404","/ar/admin","/ar/login","/ar/offline","/ar/404","/project-detail","/blog"];
}
