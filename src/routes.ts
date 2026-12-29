import {matchRoutes} from "react-router-dom";
import {articles,projects,roles,projectIn,articleIn,asset,origin,type Locale} from "./content/data";
const table=[{path:"/",id:"home"},{path:"/about",id:"about"},{path:"/expertise",id:"expertise"},{path:"/hire",id:"hire"},{path:"/resume",id:"resume"},{path:"/resume-ats",id:"cv"},{path:"/cv/:id",id:"cv"},{path:"/work",id:"work"},{path:"/work/:slug",id:"project"},{path:"/notes",id:"notes"},{path:"/notes/:slug",id:"article"},{path:"/contact",id:"contact"},{path:"/privacy",id:"privacy"},{path:"/admin",id:"admin"},{path:"/login",id:"login"},{path:"/offline",id:"offline"},{path:"*",id:"notfound"}];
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
 if((kind==="project"&&!project)||(kind==="article"&&!article)||(kind==="cv"&&match?.route.path==="/cv/:id"&&!role))kind="notfound";
 const canonical=href(path==="/"?"/":path+(kind==="work"||kind==="notes"?"/":""),lang);
 return {lang,path,kind,slug,id,project,article,role,canonical,private:["admin","login","offline","notfound"].includes(kind)};
}
export type Route=ReturnType<typeof resolveRoute>;
/** Clamp a meta description to a search-friendly length: prefer the last full sentence inside the limit, else a word boundary with an ellipsis. */
function clampDesc(s:string,max=158){if(s.length<=max)return s;const cut=s.slice(0,max);const ends=[cut.lastIndexOf(". "),cut.lastIndexOf("! "),cut.lastIndexOf("? ")].map(x=>x+1);const end=Math.max(...ends);if(end>=60)return s.slice(0,end).trim();const sp=cut.lastIndexOf(" ");return (sp>=60?s.slice(0,sp):cut).trim()+"…"}
/** Keep the HTML title within ~70 characters: fall back to the product name (text before the em dash) when the full title overflows. */
function titleTag(t:string){const suffix=" | Mohammed Rilan J";if(t.length+suffix.length<=70)return t+suffix;const name=t.split(" — ")[0];return (name.length+suffix.length<=70?name:t.slice(0,68))+suffix}
export function metadata(r:Route){
 const a=r.lang==="ar",p=r.project&&projectIn(r.project,r.lang),n=r.article&&articleIn(r.article,r.lang);
 const labels:Record<string,string>={home:a?"مهندس البرمجيات والذكاء الاصطناعي":"Full-Stack & AI Engineer · Dubai",about:a?"نبذة ونظرة مهنية":"About",expertise:a?"الخبرات الهندسية":"Engineering expertise",hire:a?"نظرة عامة للتوظيف":"Recruiter overview",work:a?"المشاريع":"Project directory",notes:a?"المقالات التقنية":"Technical articles",resume:a?"السيرة المهنية":"Professional resume",cv:r.role?(a?r.role.ar:r.role.title):(a?"السيرة الذاتية":"ATS-friendly CV"),contact:a?"التواصل":"Contact",privacy:a?"الخصوصية":"Privacy",admin:a?"مساحة المسودات":"Draft workspace",login:a?"الإدارة":"Administration",offline:a?"دون اتصال":"Offline",notfound:a?"الصفحة غير موجودة":"Page not found"};
 const aboutDesc=a?"مهندس برمجيات وذكاء اصطناعي مقيم في دبي: المسار المهني والقيم الهندسية والتعليم.":"Dubai-based full-stack and AI engineer: professional path, engineering values and education.";
 const expertiseDesc=a?"أربع مسارات هندسية: الذكاء الاصطناعي والبرمجيات المتكاملة والسحابة والجوال مع مهارات ومشاريع مختارة لكل مسار.":"Four engineering tracks — AI, full-stack, cloud and mobile — with skills and selected case studies for each.";
 const desc=p?.description||n?.excerpt||(r.kind==="about"?aboutDesc:r.kind==="expertise"?expertiseDesc:(a?"مهندس برمجيات وذكاء اصطناعي في دبي. مشاريع تقنية ومقالات وسيرة مهنية.":"Dubai-based full-stack and AI engineer: documented projects, technical articles and professional experience."));
 return {title:titleTag(p?.title||n?.title||labels[r.kind]||labels.notfound),description:clampDesc(desc),image:asset(p?.image||n?.image||"./assets/images/optimized/rilan-avator.webp"),canonical:r.canonical,noindex:r.private};
}
export function pagePaths(){
 const base=["/","/about","/expertise","/hire","/resume","/resume-ats","/work/","/notes/","/contact","/privacy",...roles.map(r=>"/cv/"+r.id),...projects.map(p=>"/work/"+p.slug),...articles.map(p=>"/notes/"+p.slug)];
 return [...base,...base.map(p=>href(p,"ar")),"/admin","/login","/offline","/404","/ar/admin","/ar/login","/ar/offline","/ar/404","/project-detail","/blog"];
}

/** One canonical metadata model for both prerendered and client navigation. */
export function pageHead(r:Route,alias=false){
 const m=metadata(r),indexable=!m.noindex&&!alias;
 const path=r.path+(r.kind==="work"||r.kind==="notes"?"/":"");
 const meta={
  description:m.description,robots:indexable?"index, follow":"noindex, nofollow",
  "og:title":m.title,"og:description":m.description,"og:url":origin+m.canonical,
  "og:image":new URL(m.image,origin).href,"og:type":r.kind==="article"?"article":"website",
  "twitter:card":"summary_large_image","twitter:title":m.title,"twitter:description":m.description,
  "twitter:image":new URL(m.image,origin).href
 };
 const alternates=indexable?[{lang:"en",url:origin+href(path,"en")},{lang:"ar",url:origin+href(path,"ar")},{lang:"x-default",url:origin+href(path,"en")}]:[];
 const schema=indexable&&r.kind==="article"&&r.article?{"@context":"https://schema.org","@type":"BlogPosting",headline:m.title,description:m.description,datePublished:r.article.date,inLanguage:r.lang,author:{"@type":"Person",name:"Mohammed Rilan J",url:origin},mainEntityOfPage:origin+m.canonical}:indexable&&r.kind==="home"?{"@context":"https://schema.org","@type":"Person",name:"Mohammed Rilan J",jobTitle:r.lang==="ar"?"مهندس البرمجيات والذكاء الاصطناعي":"Full-Stack & AI Engineer",url:origin}:null;
 return {title:m.title,canonical:origin+m.canonical,meta,alternates,schema};
}
