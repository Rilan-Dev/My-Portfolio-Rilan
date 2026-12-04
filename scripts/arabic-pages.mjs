import fs from "node:fs";
import assert from "node:assert/strict";
export function arabicPages({j,base,e,write}){
 const ar=JSON.parse(fs.readFileSync("data/arabic-overviews.json","utf8"));
 const full=JSON.parse(fs.readFileSync("data/arabic-articles.json","utf8"));
 const projects=JSON.parse(fs.readFileSync("data/arabic-project-details.json","utf8"));
 assert.deepEqual(Object.keys(projects).sort(),j.portfolio.projects.map(x=>x.slug).sort());
 assert.deepEqual(Object.keys(ar.projects).sort(),j.portfolio.projects.map(x=>x.slug).sort());
 assert.deepEqual(Object.keys(ar.articles).sort(),j.blog.posts.map(x=>x.slug).sort());
 assert.deepEqual(Object.keys(full).sort(),j.blog.posts.map(x=>x.slug).sort());
 const route=(type,slug)=>"/ar/"+type+"/"+slug;
 function article(text){
  let html="",bullets=[];
  const flush=()=>{if(bullets.length){html+="<ul>"+bullets.map(x=>"<li>"+e(x)+"</li>").join("")+"</ul>";bullets=[]}};
  for(const x of text.split(/\r?\n/)){if(x.startsWith("- ")){bullets.push(x.slice(2));continue}flush();if(!x.trim()||x.startsWith("# "))continue;html+=x.startsWith("## ")?"<h2>"+e(x.slice(3))+"</h2>":"<p>"+e(x)+"</p>"}
  flush();return html;
 }
 function shell(title,description,body,path){
 return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(title)+' | محمد ريلان</title><meta name="description" content="'+e(description)+'"><link rel="canonical" href="'+e(base+path)+'"><link rel="stylesheet" href="/assets/css/static-portfolio.css?v=3"><link rel="manifest" href="/manifest.webmanifest"><script defer src="/assets/js/offline.js"></script><script defer src="/assets/js/rum.js"></script></head><body><a class="skip" href="#main">تجاوز إلى المحتوى</a><header class="site-head"><a class="brand" href="/ar/">محمد ريلان</a><nav aria-label="التنقل"><a href="/ar/work/">المشاريع</a><a href="/ar/notes/">المقالات</a><a href="/hire" lang="en">English</a></nav></header><main id="main">'+body+'</main><footer><span>محمد ريلان · دبي، الإمارات العربية المتحدة</span><a href="/privacy" lang="en">Privacy</a></footer></body></html>';
 }
 const out=[];
 for(const [key,type,label,items,original] of [["projects","work","المشاريع",j.portfolio.projects,"work"],["articles","notes","المقالات التقنية",j.blog.posts,"notes"]]){
 let cards="";
 for(const p of items){
  const a=ar[key][p.slug];assert.ok(/[\u0600-\u06ff]/.test(a.title)&&a.summary.length>50);
  const path=route(type,p.slug),link="/"+original+"/"+p.slug,isArticle=key==="articles";
  if(isArticle){
   assert.ok(full[p.slug].length>500&&/[\u0600-\u06ff]/.test(full[p.slug]));
   for(const prefix of ["## ","- "])assert.equal(full[p.slug].split("\n").filter(x=>x.startsWith(prefix)).length,p.content.split("\n").filter(x=>x.startsWith(prefix)).length,"Translation structure: "+p.slug);
  }
  let projectBody="";
  if(!isArticle){
   const d=projects[p.slug],labels=["التحدي الهندسي","منهج التصميم","المفاضلات والتحقق","حدود الأدلة"];
   for(const k of ["features","architecture","engineeringNotes"]){
    assert.equal(d[k].length,p[k].length,"Project translation parity: "+p.slug+" "+k);
    assert.ok(d[k].every(x=>/[؀-ۿ]/.test(x)));
   }
   assert.ok(d.role&&d.evidence);
   projectBody='<section><h2>الدور والمساهمة</h2><p>'+e(d.role)+'</p><h2>الوظائف ومجالات العمل</h2><ul>'+d.features.map(x=>'<li>'+e(x)+'</li>').join("")+'</ul><h2>التقنيات</h2><div class="static-tags" dir="ltr">'+p.technologies.map(t=>'<span>'+e(t)+'</span>').join("")+'</div></section><section><h2>البنية المفاهيمية</h2><p>اختر مرحلة للاطلاع على موضعها في التدفق المفاهيمي.</p><ol class="flow">'+d.architecture.map((x,i)=>'<li><details><summary>'+e(x)+'</summary><p>'+e((i?"تستقبل من: "+d.architecture[i-1]+". ":"بداية التدفق. ")+(i+1<d.architecture.length?"المرحلة التالية: "+d.architecture[i+1]+".":"المرحلة الأخيرة."))+'</p></details></li>').join("")+'</ol></section><section><h2>القرارات الهندسية</h2>'+d.engineeringNotes.map((x,i)=>'<h3>'+labels[i]+'</h3><p>'+e(x)+'</p>').join("")+'</section><section><h2>الأدلة وحدود التحقق</h2><p>'+e(d.evidence)+'</p><p>تتوفر روابط المصدر العام والعروض المرئية، عند وجودها، في دراسة الحالة الإنجليزية.</p></section>';
  }
  const body=isArticle?'<article class="reading" lang="ar">'+article(full[p.slug])+'</article><p class="muted">ترجمة عربية للمقال الإنجليزي، مع الحفاظ على نطاق الأدلة والقيود الواردة فيه.</p>':projectBody;
  const content='<header class="intro"><p class="eyebrow">'+label+(isArticle?' · ترجمة عربية':' · دراسة تقنية بالعربية')+'</p><h1>'+e(a.title)+'</h1><p class="lead">'+e(a.summary)+'</p></header>'+body+'<div class="actions"><a class="primary" lang="en" href="'+e(link)+'">Full English '+(isArticle?"article":"case study")+'</a><a href="/ar/'+type+'/">عرض الكل</a></div>';
  write(path.slice(1)+".html",shell(a.title,a.summary,content,path));out.push(path);
  cards+='<article class="tile"><h2><a href="'+e(path)+'">'+e(a.title)+'</a></h2><p>'+e(a.summary)+'</p><a lang="en" href="'+e(link)+'">English detail</a></article>';
 }
 const path="/ar/"+type+"/";const intro=key==="articles"?"مقالات تقنية مترجمة إلى العربية مع روابط للنسخ الإنجليزية.":"دراسات تقنية بالعربية تتضمن المساهمات والبنية والقرارات الهندسية وحدود التحقق، مع روابط للنسخ الإنجليزية.";
 write(path.slice(1)+"index.html",shell(label,intro,'<header class="intro"><h1>'+label+'</h1><p>'+intro+'</p></header><div class="tiles">'+cards+'</div>',path));out.push(path);
 }
 return out;
}
