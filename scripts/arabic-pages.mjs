import fs from "node:fs";
import assert from "node:assert/strict";
export function arabicPages({j,base,e,write}){
 const ar=JSON.parse(fs.readFileSync("data/arabic-overviews.json","utf8"));
 assert.deepEqual(Object.keys(ar.projects).sort(),j.portfolio.projects.map(x=>x.slug).sort());
 assert.deepEqual(Object.keys(ar.articles).sort(),j.blog.posts.map(x=>x.slug).sort());
 const route=(type,slug)=>"/ar/"+type+"/"+slug;
 function shell(title,description,body,path){
 return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(title)+' | محمد ريلان</title><meta name="description" content="'+e(description)+'"><link rel="canonical" href="'+e(base+path)+'"><link rel="stylesheet" href="/assets/css/static-portfolio.css?v=3"><link rel="manifest" href="/manifest.webmanifest"><script defer src="/assets/js/offline.js"></script><script defer src="/assets/js/rum.js"></script></head><body><a class="skip" href="#main">تجاوز إلى المحتوى</a><header class="site-head"><a class="brand" href="/ar/">محمد ريلان</a><nav aria-label="التنقل"><a href="/ar/work/">المشاريع</a><a href="/ar/notes/">المقالات</a><a href="/hire" lang="en">English</a></nav></header><main id="main">'+body+'</main><footer><span>محمد ريلان · دبي، الإمارات العربية المتحدة</span><a href="/privacy" lang="en">Privacy</a></footer></body></html>';
 }
 const out=[];
 for(const [key,type,label,items,original] of [["projects","work","المشاريع",j.portfolio.projects,"work"],["articles","notes","المقالات التقنية",j.blog.posts,"notes"]]){
 let cards="";
 for(const p of items){
  const a=ar[key][p.slug];assert.ok(/[\u0600-\u06ff]/.test(a.title)&&a.summary.length>50);
  const path=route(type,p.slug),link="/"+original+"/"+p.slug;
  const content='<header class="intro"><p class="eyebrow">'+label+' · ملخص عربي</p><h1>'+e(a.title)+'</h1><p class="lead">'+e(a.summary)+'</p></header><p class="muted">هذا ملخص باللغة العربية. النسخة الإنجليزية تتضمن التفاصيل الهندسية الكاملة وحدود التحقق.</p>'+(key==="projects"?'<section><h2>التقنيات</h2><div class="static-tags" dir="ltr">'+p.technologies.map(t=>'<span>'+e(t)+'</span>').join("")+'</div></section>':"")+'<div class="actions"><a class="primary" lang="en" href="'+e(link)+'">Full English '+(key==="projects"?"case study":"article")+'</a><a href="/ar/'+type+'/">عرض الكل</a></div>';
  write(path.slice(1)+".html",shell(a.title,a.summary,content,path));out.push(path);
  cards+='<article class="tile"><h2><a href="'+e(path)+'">'+e(a.title)+'</a></h2><p>'+e(a.summary)+'</p><a lang="en" href="'+e(link)+'">English detail</a></article>';
 }
 const path="/ar/"+type+"/";write(path.slice(1)+"index.html",shell(label,"ملخصات عربية للأعمال الهندسية والمقالات التقنية.",'<header class="intro"><h1>'+label+'</h1><p>ملخصات عربية مع روابط للتفاصيل الكاملة باللغة الإنجليزية.</p></header><div class="tiles">'+cards+'</div>',path));out.push(path);
 }
 return out;
}
