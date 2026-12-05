import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
import {serializeJsonLd} from "./html-utils.mjs";
import {render,pagePaths,resolveRoute,metadata,pageHead} from "../.vite-ssr/entry-server.js";
const origin="https://portfolio.mohammedrilan-ksa.workers.dev";
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shell=fs.readFileSync("dist/index.html","utf8");
const paths=pagePaths();
const outputs=[];
const write=(file,content)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,content)};
for(const route of paths){
 const r=resolveRoute(route),m=metadata(r),target=route==="/"?"index.html":route.endsWith("/")?route.slice(1)+"index.html":route.slice(1)+".html";
 const isAlias=route==="/project-detail"||route==="/blog";
 const head=pageHead(r,isAlias);
 const tags=Object.entries(head.meta).map(([name,value])=>'<meta '+(name.startsWith("og:")?"property":"name")+'="'+esc(name)+'" content="'+esc(value)+'">').join("")+'<link rel="canonical" href="'+esc(head.canonical)+'">'+head.alternates.map(a=>'<link rel="alternate" hreflang="'+esc(a.lang)+'" href="'+esc(a.url)+'">').join("");
 const schema=head.schema;
 const html=shell.replace('<html lang="en" dir="ltr">','<html lang="'+r.lang+'" dir="'+(r.lang==="ar"?"rtl":"ltr")+'">').replace(/<title>.*?<\/title>/,()=>'<title>'+esc(m.title)+'</title>'+tags+(schema?'<script type="application/ld+json" data-portfolio-schema>'+serializeJsonLd(schema)+'</script>':"")).replace('<div id="root"></div>',()=>'<div id="root" data-route="'+esc(r.canonical)+'">'+render(route)+'</div>');
 if(!html.includes('<h1'))throw Error("Missing prerender "+route);
 write("dist/"+target,html);
 outputs.push({route,target,canonical:m.canonical,private:m.noindex||isAlias});
}
const indexable=outputs.filter(x=>!x.private);
const canonicalPaths=new Set(indexable.map(x=>x.canonical));
if(canonicalPaths.size!==indexable.length)throw Error("Duplicate canonical sitemap paths");
write("dist/sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+indexable.map(x=>{
 const head=pageHead(resolveRoute(x.route));
 for(const a of head.alternates){if(!canonicalPaths.has(new URL(a.url).pathname))throw Error("Unpublished locale alternate: "+a.url)}
 return '<url><loc>'+esc(origin+x.canonical)+'</loc>'+head.alternates.map(a=>'<xhtml:link rel="alternate" hreflang="'+esc(a.lang)+'" href="'+esc(a.url)+'"/>').join("")+'</url>';
}).join("\n")+'</urlset>\n');
const data=JSON.parse(fs.readFileSync("data/exported-portfolio.json","utf8"));
write("dist/data/exported-portfolio.json",JSON.stringify(data,null,2)+"\n");
const assets=[...new Set([...fs.readdirSync("dist/assets").filter(f=>/\.(js|css)$/.test(f)).map(f=>"/assets/"+f),data.personalInfo.avatar,...data.portfolio.projects.map(p=>p.image),...data.blog.posts.map(p=>p.image),...data.about.services.map(p=>p.icon)].map(x=>x.replace(/^\./,"")))];
const cachePages=[...indexable.map(x=>x.canonical).filter(p=>!p.endsWith("/contact")&&!p.endsWith("/privacy")),"/offline","/ar/offline"];
const version=createHash("sha256");for(const x of outputs)version.update(fs.readFileSync("dist/"+x.target));for(const x of assets)version.update(fs.readFileSync("dist"+x));const key=version.digest("hex").slice(0,16);
write("dist/offline-manifest.json",JSON.stringify({version:key,pages:cachePages,assets}));
write("dist/route-manifest.json",JSON.stringify(outputs,null,2));
console.log("Prerendered",outputs.length,"routes from shared React components;",indexable.length,"indexable");
