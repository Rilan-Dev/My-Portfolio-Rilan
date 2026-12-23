const {chromium,firefox}=require(process.env.PLAYWRIGHT_MODULE_PATH||"playwright"),assert=require("node:assert/strict"),fs=require("node:fs"),{spawn}=require("node:child_process");
const port=18819,base=process.env.QA_BASE||"http://127.0.0.1:"+port;
const srv=process.env.QA_BASE?null:spawn(process.execPath,["node_modules/vite/bin/vite.js","preview","--host","127.0.0.1","--port",String(port),"--strictPort"],{stdio:"ignore"});
const routes=JSON.parse(fs.readFileSync("dist/route-manifest.json")),data=JSON.parse(fs.readFileSync("data/exported-portfolio.json")),report=[];
const record=(name,detail={})=>report.push({name,ok:true,...detail});
async function launch(engine=chromium){const exe=engine===chromium?process.env.CHROMIUM_EXECUTABLE:process.env.FIREFOX_EXECUTABLE;return engine.launch({headless:true,...(exe?{executablePath:exe}:{}),...(engine===chromium?{args:["--no-sandbox"]}:{})})}
(async()=>{if(srv){for(let i=0;i<30;i++){try{if((await fetch(base)).ok)break}catch{}await new Promise(r=>setTimeout(r,300))}}
const b=await launch();try{
 // Design contract: fail against the old sidebar layout before implementation.
 const ui=await b.newContext({viewport:{width:1440,height:900}}),up=await ui.newPage();
 await up.goto(base+"/");
 assert.equal(await up.locator(".site-header").count(),1,"premium shell exposes one site header");
 assert.equal(await up.locator(".profile-panel").count(),0,"permanent profile sidebar is removed");
 const wide=await up.locator(".layout").boundingBox();
 assert.ok(wide.width>=1267,"desktop content must use at least 88% of the viewport: "+wide.width);
 assert.equal(await up.locator(".hero-canvas").count(),1,"home hero has a dedicated visual canvas");
 await up.waitForFunction(()=>document.querySelector(".hero-visual")?.getAttribute("data-renderer")!=="pending");
 assert.ok(["webgl","fallback"].includes(await up.locator(".hero-visual").getAttribute("data-renderer")),"hero renderer must settle to WebGL or fallback");
 if(await up.locator(".hero-visual").getAttribute("data-renderer")==="webgl"){const pause=up.getByRole("button",{name:"Pause motion"});await pause.click();await up.waitForFunction(()=>document.querySelector(".hero-canvas")?.getAttribute("data-motion-state")==="static");await up.getByRole("button",{name:"Resume motion"}).click();await up.waitForFunction(()=>document.querySelector(".hero-canvas")?.getAttribute("data-motion-state")==="animated");record("WebGL pause and resume control")}
 await up.setViewportSize({width:1844,height:900});const heroBounds=await up.locator(".hero").boundingBox();assert.ok(heroBounds.width>=1750,"Wide desktop hero uses available width");await up.setViewportSize({width:1440,height:900});
 const coverWidths=await up.locator(".project-card img").evaluateAll(async images=>Promise.all(images.map(async image=>{image.loading="eager";try{await image.decode();return image.naturalWidth}catch{return 0}})));
 assert.ok(coverWidths.length===9&&coverWidths.every(width=>width>0),"all featured project and article covers decode: "+coverWidths.join(","));
 assert.equal(await up.locator(".project-card").count(),9,"home shows six projects and three editorial cards");
 assert.equal(await up.locator(".hero a[href='/resume-ats']").count(),1);
 assert.equal(await up.locator(".hero a[href='/contact']").count(),1);
 await up.setViewportSize({width:768,height:1024});await up.goto(base+"/work/");
 assert.ok(await up.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1,"tablet layout must not overflow");
 const t1=await up.locator(".project-card").nth(0).boundingBox(),t2=await up.locator(".project-card").nth(1).boundingBox();
 assert.ok(Math.abs(t1.x-t2.x)>100,"tablet project cards use two columns");
 await up.setViewportSize({width:390,height:844});await up.goto(base+"/");
 assert.ok(await up.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1,"mobile layout must not overflow");
 assert.ok((await up.locator(".hero a[href='/resume-ats']").boundingBox()).y<844,"mobile CV action remains reachable in the first viewport");
 assert.ok((await up.locator(".site-header").boundingBox()).height<180,"mobile header remains compact");
 await up.goto(base+"/ar/");assert.equal(await up.locator("html").getAttribute("dir"),"rtl");
 assert.ok(await up.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1,"Arabic home must not overflow");
 record("Premium shell width, sidebar removal, responsive grids, hero and bilingual actions");
 await ui.close();
 const reduced=await b.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"}),rp=await reduced.newPage();
 await rp.goto(base+"/");assert.equal(await rp.locator(".hero-canvas").getAttribute("data-motion-state"),"static");
 record("Reduced-motion hero renders without continuous animation");await reduced.close();
 const fallback=await b.newContext({viewport:{width:1440,height:900}});
 await fallback.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type==="webgl"||type==="experimental-webgl")return null;return original.call(this,type,...args)}});
 const fp=await fallback.newPage();await fp.goto(base+"/");
 assert.equal(await fp.locator(".hero-visual").getAttribute("data-renderer"),"fallback");
 assert.ok(await fp.locator(".hero-visual").isVisible());record("Hero remains visible without WebGL");await fallback.close();

 const ctx=await b.newContext({javaScriptEnabled:false,viewport:{width:360,height:800}});
 await Promise.all(Array.from({length:5},async(_,i)=>{const p=await ctx.newPage();for(const r of routes.filter(x=>!x.private).filter((x,n)=>n%5===i)){
 const response=await p.goto(base+r.route,{waitUntil:"domcontentloaded",timeout:15000});
 assert.ok(response.ok(),r.route+" HTTP "+response.status());assert.equal(await p.locator("main h1").count(),1,r.route);assert.equal(await p.locator("html").getAttribute("lang"),r.route.startsWith("/ar")?"ar":"en");assert.equal(await p.locator("html").getAttribute("dir"),r.route.startsWith("/ar")?"rtl":"ltr");assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1,r.route+" overflow");assert.ok((await p.locator('link[rel=canonical]').getAttribute("href")).endsWith(r.canonical));
 const path=r.route.replace(/^\/ar(?=\/)/,""),project=data.portfolio.projects.find(x=>path==="/work/"+x.slug),article=data.blog.posts.find(x=>path==="/notes/"+x.slug);
 if(project){assert.equal(await p.locator(".flow summary").count(),project.architecture.length);await p.locator(".flow summary").first().click();assert.equal(await p.locator(".flow details[open]").count(),1)}
 if(article)assert.equal(await p.locator("article.reading h2").count(),article.content.split("\n").filter(x=>x.startsWith("## ")).length);
 const alternates=await p.locator('link[rel="alternate"][hreflang]').evaluateAll(els=>els.map(e=>({lang:e.hreflang,path:new URL(e.href).pathname})));
 assert.deepEqual(alternates.map(a=>a.lang).sort(),["ar","en","x-default"]);
 for(const a of alternates)assert.ok(routes.some(x=>!x.private&&x.canonical===a.path),r.route+" missing alternate "+a.path);
 record("Prerendered route "+r.route);
 }await p.close()}));await ctx.close();
 const c=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true,serviceWorkers:"block"}),p=await c.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error"&&/hydration|Minified React error/.test(m.text()))errors.push(m.text())});
 for(const locale of ["","/ar"]){
  await p.goto(base+locale+"/");await p.waitForFunction(()=>document.readyState==="complete");
  const header=p.locator(".site-header"),hero=await p.locator(".hero").boundingBox(),cv=await p.locator('.hero a[href="'+locale+'/resume-ats"]').boundingBox();
  assert.equal(await header.count(),1,locale+" compact navigation exists");
  assert.equal(await p.locator(".profile-panel").count(),0,locale+" profile rail is absent");
  assert.ok(hero.y<360,locale+" hero below mobile budget: "+hero.y);
  assert.ok(cv.y+cv.height<=844,locale+" CV CTA below initial viewport: "+cv.y);
  assert.ok((await header.boundingBox()).height<180,locale+" mobile header is not compact");
  record("Mobile portfolio landing and first-fold actions "+(locale||"en"),{heroTop:Math.round(hero.y),cvTop:Math.round(cv.y)});
 }
 for(const route of ["/work/","/hire","/ar/work/","/ar/hire"]){
  await p.goto(base+route);
  const h=await p.locator("main h1").boundingBox();
  assert.ok(h.y<400,route+" heading pushed below mobile budget: "+h.y);
  record("Mobile directory and recruiter heading "+route,{headingTop:Math.round(h.y)});
 }
 await p.setViewportSize({width:1440,height:844});await p.waitForFunction(()=>document.querySelector(".site-header")?.getBoundingClientRect().height<120);
 await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>document.querySelector(".site-header")?.getBoundingClientRect().height<180);record("Responsive navigation breakpoint");
 await p.goto(base+"/work/");await p.locator("#project-search").fill("Clara");await p.waitForFunction(count=>document.querySelectorAll(".project-card").length<count,data.portfolio.projects.length);await p.locator("#project-search").fill("");await p.waitForFunction(count=>document.querySelectorAll(".project-card").length===count,data.portfolio.projects.length);await p.getByRole("button",{name:"AI & Agents",exact:true}).click();await p.waitForFunction(count=>document.querySelectorAll(".project-card").length<count,data.portfolio.projects.length);await p.getByRole("button",{name:"All projects",exact:true}).click();await p.waitForFunction(count=>document.querySelectorAll(".project-card").length===count,data.portfolio.projects.length);assert.ok(await p.locator(".project-card").evaluateAll(cards=>cards.every(card=>getComputedStyle(card).opacity!=="0")),"Restored filter results must never remain invisible");record("Project search and filters");const access=JSON.parse(fs.readFileSync("data/project-endpoints.json"));const numPublic=Object.values(access).filter(x=>["public","store"].includes(x.state)).length;await p.locator('[data-access-filter="public"]').click();await p.waitForFunction(count=>document.querySelectorAll(".directory-grid .project-card").length===count,numPublic);assert.equal(await p.locator(".card-visit").count(),numPublic);await p.locator(".reset-filters").click();await p.waitForFunction(count=>document.querySelectorAll(".directory-grid .project-card").length===count,data.portfolio.projects.length);await p.locator("#project-search").fill("fvisionlandscaping.com");await p.waitForFunction(()=>document.querySelectorAll(".directory-grid .project-card").length===1);assert.equal(await p.locator(".card-visit").getAttribute("href"),"https://www.fvisionlandscaping.com/");await p.locator(".reset-filters").click();record("Public evidence filter, reset and domain search");await p.goto(base+"/work/?q=Workspace%20tool%20runner");await p.waitForFunction(()=>document.querySelectorAll(".directory-grid .project-card").length===1);assert.match(await p.locator(".directory-grid .project-card").innerText(),/Forge AI/);record("Directory searches architecture and engineering features");await p.goto(base+"/work/?sort=evidence");await p.waitForFunction(()=>document.querySelector("#project-sort")?.value==="evidence");assert.equal(await p.locator(".directory-grid .project-card").first().locator("[data-evidence]").getAttribute("data-evidence"),"actual");await p.locator("#project-sort").selectOption("live");await p.waitForFunction(()=>new URL(location.href).searchParams.get("sort")==="live");assert.equal(await p.locator(".directory-grid .project-card").first().locator(".card-visit").count(),1);await p.locator(".reset-filters").click();await p.waitForFunction(()=>!new URL(location.href).searchParams.has("sort"));record("Shareable directory sort and reset");
 await p.goto(base+"/work/?q=fvisionlandscaping.com&access=public");await p.waitForFunction(()=>document.querySelectorAll(".directory-grid .project-card").length===1);assert.equal(await p.locator("#project-search").inputValue(),"fvisionlandscaping.com");await p.getByRole("link",{name:/Switch to Arabic/}).click();await p.waitForURL("**/ar/work/?q=fvisionlandscaping.com&access=public");assert.equal(await p.locator(".directory-grid .project-card").count(),1);await p.locator(".directory-grid .read-more").click();await p.goBack();await p.waitForFunction(()=>document.querySelectorAll(".directory-grid .project-card").length===1);assert.equal(await p.locator("#project-search").inputValue(),"fvisionlandscaping.com");await p.locator(".reset-filters").click();await p.waitForFunction(count=>document.querySelectorAll(".directory-grid .project-card").length===count,data.portfolio.projects.length);await p.locator('[data-access-filter="video"]').click();await p.waitForFunction(count=>document.querySelectorAll(".directory-grid .project-card").length===count,data.portfolio.projects.filter(x=>x.demoVideo).length);assert.ok(new URL(p.url()).searchParams.get("access")==="video");await p.locator('[data-access-filter="unavailable"]').click();await p.waitForFunction(count=>document.querySelectorAll(".directory-grid .project-card").length===count,Object.values(access).filter(x=>x.state==="unavailable").length);assert.equal(await p.locator(".card-visit").count(),0);record("Shareable bilingual directory, history, recorded and unavailable filters");
 await p.goto(base+"/work/clara-ai-platform");await p.getByRole("link",{name:/Switch to Arabic/}).click();await p.waitForURL("**/ar/work/clara-ai-platform");await p.waitForFunction(()=>document.documentElement.dir==="rtl");assert.match(await p.locator("main h1").innerText(),/Clara/);assert.equal(await p.locator("video").count(),1);assert.equal(await p.locator(".media-grid img").count(),1);await p.locator(".flow summary").first().click();assert.equal(await p.locator(".flow details[open]").count(),1);await p.getByRole("link",{name:/Switch to English/}).click();await p.waitForURL("**/work/clara-ai-platform");await p.waitForFunction(()=>document.documentElement.dir==="ltr");record("Same project bilingual switching and media");
 for(const slug of ["clara-ai-platform","camofox-control-center","bridgehead-infrastructure","nexahub","dynamic-ui-runtime"]){await p.goto(base+"/work/"+slug);const m=access[slug].links[0];assert.equal(await p.locator(".endpoint-links a").first().getAttribute("href"),m.url);assert.equal(await p.locator(".media-source a").getAttribute("href"),m.url);assert.equal(await p.locator("video").getAttribute("poster"),await p.locator(".media-grid img").first().getAttribute("src"));assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1);record("Canonical primary link and matching poster "+slug)}
 await p.goto(base+"/notes/");await p.locator("#article-search").fill("retrieval");await p.waitForFunction(()=>document.querySelectorAll(".project-card").length<19);await p.locator("#article-search").fill("");await p.waitForFunction(()=>document.querySelectorAll(".project-card").length===19);assert.ok(await p.locator(".project-card").evaluateAll(cards=>cards.every(card=>getComputedStyle(card).opacity!=="0")),"Restored articles must never remain invisible");record("Article search");
 await p.goto(base+"/");await p.locator('nav a[href="/notes/"]').click();await p.waitForURL("**/notes/");await p.locator('a[href="/notes/provider-adapters"]').first().click();await p.waitForURL("**/notes/provider-adapters");await p.waitForFunction(()=>document.querySelector('meta[property="og:type"]')?.getAttribute("content")==="article");assert.equal(await p.locator('meta[property="og:url"]').getAttribute("content"),"https://portfolio.mohammedrilan-ksa.workers.dev/notes/provider-adapters");assert.equal(await p.locator('link[hreflang="ar"]').getAttribute("href"),"https://portfolio.mohammedrilan-ksa.workers.dev/ar/notes/provider-adapters");assert.equal(await p.locator('script[data-portfolio-schema]').count(),1);assert.equal(JSON.parse(await p.locator('script[data-portfolio-schema]').textContent())["@type"],"BlogPosting");await p.getByRole("link",{name:/Switch to Arabic/}).click();await p.waitForURL("**/ar/notes/provider-adapters");await p.waitForFunction(()=>JSON.parse(document.querySelector('script[data-portfolio-schema]')?.textContent||"{}").inLanguage==="ar");await p.locator('footer a[href="/ar/admin"]').click();await p.waitForURL("**/ar/admin");await p.waitForFunction(()=>document.querySelector('meta[name="robots"]')?.getAttribute("content")==="noindex, nofollow");assert.equal(await p.locator('link[hreflang]').count(),0);assert.equal(await p.locator('script[data-portfolio-schema]').count(),0);record("SPA metadata, locale alternates and private noindex");
 await p.goto(base+"/project-detail.html?slug=clara-ai-platform");await p.waitForURL("**/work/clara-ai-platform");assert.match(await p.locator("main h1").innerText(),/Clara/);await p.goto(base+"/blog.html?slug=provider-adapters");await p.waitForURL("**/notes/provider-adapters");record("Legacy detail links");
 await p.goto(base+"/#portfolio");await p.waitForURL("**/work/");record("Legacy section hash");
 await p.goto(base+"/admin");await p.locator("#editor").fill("{");await p.locator("#save").click();assert.match(await p.locator('[role=status]').innerText(),/rejected/);await p.locator("#collection").selectOption("posts");const download=p.waitForEvent("download");await p.locator("#export-entry").click();assert.ok((await download).suggestedFilename().endsWith("-server-draft.json"));record("Local draft validation and export");
 await p.goto(base+"/contact");await p.locator("#fullname").fill("Test");await p.locator("#email").fill("test@example.invalid");await p.locator("#message").fill("Synthetic validation only.");assert.equal(await p.locator("form").evaluate(x=>x.checkValidity()),true);record("Contact validation without external send");
 for(const cv of ["resume-ats","cv/ai","cv/fullstack","cv/devops","cv/mobile"]){await p.goto(base+"/"+cv);assert.equal(await p.locator(".cv").count(),1);const url=await p.locator('a[download][href$=".pdf"]').getAttribute("href");const res=await p.request.get(base+url);assert.ok(res.ok());assert.ok((await res.body()).subarray(0,5).equals(Buffer.from("%PDF-")));record("CV "+cv)}
 await p.emulateMedia({reducedMotion:"reduce"});
 const axe=process.env.AXE_PATH||require.resolve("axe-core/axe.min.js");for(const route of ["/","/work/","/work/clara-ai-platform","/notes/provider-adapters","/ar/","/ar/work/","/ar/work/clara-ai-platform","/ar/notes/provider-adapters","/contact","/privacy","/admin","/resume-ats"]){await p.goto(base+route);await p.addScriptTag({path:axe});const v=await p.evaluate(async()=>{const r=await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});return r.violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)}))});assert.deepEqual(v,[],route);record("Accessibility "+route)}
 assert.deepEqual(errors,[]);record("No page/hydration errors");await c.close();
 const host="https://portfolio.mohammedrilan-ksa.workers.dev",endpoint="https://rilan-portfolio-backend.vercel.app/api/portfolio?op=rum",seen=[];
 const ac=await b.newContext({serviceWorkers:"block"});
 await ac.route(host+"/**",async r=>{const u=new URL(r.request().url());const res=await r.fetch({url:base+u.pathname+u.search});await r.fulfill({response:res})});
 await ac.route(endpoint,async r=>{if(r.request().method()==="POST"){seen.push(r.request().postDataJSON());assert.equal(r.request().headers().cookie,undefined);assert.equal(r.request().headers().referer,undefined)}await r.fulfill({status:204,headers:{"Access-Control-Allow-Origin":host,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type"}})});
 const ap=await ac.newPage();
 await ap.goto(host+"/");await ap.waitForTimeout(400);assert.equal(seen.length,0);
 await ap.goto(host+"/privacy");await ap.locator("#enable-analytics").click();await ap.waitForFunction(()=>localStorage.getItem("portfolio-performance-opt-in")==="yes");
 const event=ap.waitForRequest(r=>r.url()===endpoint&&r.method()==="POST");await ap.goto(host+"/");await event;await ap.waitForTimeout(250);assert.equal(seen.length,1);assert.deepEqual(Object.keys(seen[0]).sort(),["category","consent","metrics"]);assert.equal(seen[0].category,"home");assert.ok(Object.keys(seen[0].metrics).every(x=>["ttfb","fcp"].includes(x)));
 await ap.goto(host+"/admin");await ap.waitForTimeout(250);assert.equal(seen.length,1);
 await ap.goto(host+"/contact");await ap.waitForTimeout(250);assert.equal(seen.length,1);
 await ap.goto(host+"/privacy");await ap.locator("#disable-analytics").click();await ap.waitForFunction(()=>localStorage.getItem("portfolio-performance-opt-in")==="no");
 await ap.goto(host+"/");await ap.waitForTimeout(400);assert.equal(seen.length,1);
 await ac.addInitScript(()=>{Object.defineProperty(navigator,"globalPrivacyControl",{get:()=>true});try{localStorage.setItem("portfolio-performance-opt-in","yes")}catch{}});
 await ap.goto(host+"/");await ap.waitForTimeout(400);assert.equal(seen.length,1);await ap.goto(host+"/privacy");await ap.waitForFunction(()=>document.getElementById("enable-analytics")?.disabled===true);assert.match(await ap.locator("#analytics-state").innerText(),/privacy signal/);await ac.close();record("Consent default-off, opt-in, revocation, private-route exclusion and GPC");
 const offline=await b.newContext({viewport:{width:390,height:844}}),op=await offline.newPage();await op.goto(base+"/hire");await op.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});const cached=await op.evaluate(async()=>{const ks=await caches.keys(),c=await caches.open(ks.find(x=>x.startsWith("rilan-public-")));return (await c.keys()).map(x=>new URL(x.url).pathname)});assert.ok(cached.includes("/ar/work/clara-ai-platform"));assert.ok(!cached.some(x=>x.includes("/admin")||x.includes("/api/")||x.includes("/downloads/")||x.includes("/media/")));await offline.setOffline(true);await op.goto(base+"/ar/work/clara-ai-platform");assert.equal(await op.locator("html").getAttribute("dir"),"rtl");await op.getByRole("link",{name:/Switch to English/}).click();assert.match(await op.locator("main h1").innerText(),/Clara/);await op.goto(base+"/work/?sort=evidence&access=video");await op.waitForFunction(count=>document.querySelectorAll(".directory-grid .project-card").length===count,data.portfolio.projects.filter(x=>x.demoVideo).length);assert.equal(await op.locator("#project-sort").inputValue(),"evidence");await op.getByRole("link",{name:/Switch to Arabic/}).click();await op.waitForFunction(()=>document.documentElement.dir==="rtl");assert.equal(new URL(op.url()).searchParams.get("access"),"video");assert.equal(await op.locator(".directory-grid .project-card").count(),data.portfolio.projects.filter(x=>x.demoVideo).length);await op.reload();await op.waitForFunction(count=>document.querySelectorAll(".directory-grid .project-card").length===count,data.portfolio.projects.filter(x=>x.demoVideo).length);assert.equal(await op.locator("#project-sort").inputValue(),"evidence");assert.equal(await op.evaluate(async()=>{const k=(await caches.keys()).find(x=>x.startsWith("rilan-public-"));return (await (await caches.open(k)).keys()).some(x=>new URL(x.url).search!=="")}),false);await assert.rejects(op.goto(base+"/work/?unrecognized=1"),/ERR_INTERNET_DISCONNECTED/);record("Offline directory query navigation, locale and cache boundaries");await offline.setOffline(false);await op.goto(base+"/privacy");await op.locator("#clear-offline").click();await op.waitForFunction(async()=>!(await caches.keys()).some(x=>x.startsWith("rilan-public-")));record("Offline bilingual navigation and cache clearing",{entries:cached.length});
 await op.evaluate(()=>fetch("/work/clara-ai-platform").then(r=>r.text()));
 assert.equal(await op.evaluate(async()=>(await caches.keys()).some(k=>k.startsWith("rilan-public-"))),false,"Cleared cache must not be recreated by former controller");
 await op.goto(base+"/hire");await op.waitForTimeout(500);
 assert.equal(await op.evaluate(async()=>(await caches.keys()).some(k=>k.startsWith("rilan-public-"))),false);
 assert.equal(await op.evaluate(async()=>(await navigator.serviceWorker.getRegistrations()).length),0);
 record("Offline opt-out survives former controller requests and reload");
 await offline.close();
}finally{await b.close()}
const f=await launch(firefox);try{const p=await f.newPage({viewport:{width:360,height:800}});for(const route of ["/","/ar/","/work/","/ar/work/clara-ai-platform","/notes/provider-adapters","/cv/ai"]){const res=await p.goto(base+route);assert.ok(res.ok()||res.status()===304,route+" HTTP "+res.status());assert.equal(await p.locator("main h1").count(),1);assert.equal(await p.locator("html").getAttribute("lang"),route.startsWith("/ar")?"ar":"en");assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1);record("Firefox "+route)}}finally{await f.close()}
if(process.env.QA_WEBKIT==="1"){
 const {webkit,devices}=require(process.env.PLAYWRIGHT_MODULE_PATH||"playwright");
 const wb=await webkit.launch({headless:true,...(process.env.WEBKIT_EXECUTABLE?{executablePath:process.env.WEBKIT_EXECUTABLE}:{})});
 try{
  for(const [label,options] of [["WebKit desktop",{viewport:{width:1440,height:900}}],["WebKit iPhone emulation",devices["iPhone 13"]]]){
   const wc=await wb.newContext({...options,serviceWorkers:"block"});
   const wp=await wc.newPage();const errors=[];wp.on("pageerror",e=>errors.push(e.message));
   for(const route of ["/","/ar/","/hire","/ar/hire","/work/clara-ai-platform","/ar/work/clara-ai-platform","/notes/provider-adapters","/ar/notes/provider-adapters","/privacy","/ar/privacy","/resume-ats","/ar/cv/ai"]){
    const res=await wp.goto(base+route,{waitUntil:"load",timeout:20000});assert.ok(res.ok()||res.status()===304,route+" HTTP "+res.status());
    assert.equal(await wp.locator("main h1").count(),1);assert.equal(await wp.locator("html").getAttribute("lang"),route.startsWith("/ar")?"ar":"en");
    assert.equal(await wp.locator("html").getAttribute("dir"),route.startsWith("/ar")?"rtl":"ltr");
    assert.ok(await wp.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1,route+" horizontal overflow");
    record(label+" "+route);
   }
   await wp.goto(base+"/work/clara-ai-platform");await wp.getByRole("link",{name:/Switch to Arabic/}).click();
   await wp.waitForURL("**/ar/work/clara-ai-platform");await wp.waitForFunction(()=>document.documentElement.dir==="rtl");
   await wp.getByRole("link",{name:/Switch to English/}).click();await wp.waitForURL("**/work/clara-ai-platform");
   await wp.waitForFunction(()=>document.documentElement.dir==="ltr");assert.deepEqual(errors,[]);
   record(label+" bilingual navigation and hydration");await wc.close();
  }
 }finally{await wb.close()}
}
const bad=await fetch(base+"/not-a-real-portfolio-page");assert.equal(bad.status,404);record("Unknown URL returns 404");
const sitemap=fs.readFileSync("dist/sitemap.xml","utf8");
assert.equal((sitemap.match(/<loc>/g)||[]).length,routes.filter(x=>!x.private).length);
assert.equal((sitemap.match(/<xhtml:link /g)||[]).length,routes.filter(x=>!x.private).length*3);
assert.ok(!sitemap.includes("/admin</loc>"));record("Sitemap reciprocal language alternates and private exclusion");
})().catch(e=>{console.error(e);report.push({ok:false,error:String(e)});process.exitCode=1}).finally(()=>{fs.mkdirSync("qa",{recursive:true});fs.writeFileSync("qa/vite-migration.json",JSON.stringify(report,null,2));console.log("QA",report.filter(x=>x.ok).length,"passed",report.filter(x=>!x.ok).length,"failed");srv?.kill()});
