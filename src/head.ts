import {pageHead,type Route} from "./routes";
export function syncHead(route:Route){
 const h=pageHead(route);
 document.title=h.title;
 for(const [name,content] of Object.entries(h.meta)){
  const attr=name.startsWith("og:")?"property":"name";
  let el=document.head.querySelector<HTMLMetaElement>('meta['+attr+'="'+name+'"]');
  if(!el){el=document.createElement("meta");el.setAttribute(attr,name);document.head.append(el)}
  el.content=content;
 }
 let canonical=document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
 if(!canonical){canonical=document.createElement("link");canonical.rel="canonical";document.head.append(canonical)}
 canonical.href=h.canonical;
 for(const el of document.head.querySelectorAll('link[rel="alternate"][hreflang]'))el.remove();
 for(const a of h.alternates){const el=document.createElement("link");el.rel="alternate";el.hreflang=a.lang;el.href=a.url;document.head.append(el)}
 for(const el of document.head.querySelectorAll('script[data-portfolio-schema]'))el.remove();
 if(h.schema){const el=document.createElement("script");el.type="application/ld+json";el.dataset.portfolioSchema="";el.textContent=JSON.stringify(h.schema);document.head.append(el)}
}
