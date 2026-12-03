const browserModule = process.env.PLAYWRIGHT_MODULE_PATH || "playwright";
let chromium;
try { ({chromium}=require(browserModule)); }
catch { ({chromium}=require("/home/techadmin/.npm/_npx/705bc6b22212b352/node_modules/playwright")); }
const fs=require("node:fs"),path=require("node:path"),{spawn}=require("node:child_process");
const root=path.join(__dirname,".."),port=Number(process.env.QA_PORT || 8778);
const phase=process.env.QA_PHASE||"final";
const out=path.join(root,"qa",phase);
fs.mkdirSync(out,{recursive:true});
const server=spawn("python3",["-m","http.server",String(port),"--directory","public"],{cwd:root,stdio:"ignore"});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const results=[];
const base="http://127.0.0.1:"+port+"/";
(async()=>{
 await sleep(700);
 const candidate=process.env.CHROMIUM_EXECUTABLE || "/home/techadmin/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome";
 const browser=await chromium.launch({
   headless:true,
   ...(fs.existsSync(candidate)?{executablePath:candidate}:{}),
   args:["--no-sandbox","--disable-dev-shm-usage"]
 });
 const data=await (await (await browser.newPage()).goto(base+"data/exported-portfolio.json")).json();
 for(const width of [360,390,768,1024,1440]){
   const page=await browser.newPage({viewport:{width,height:width<=390?812:920},deviceScaleFactor:1});
   const errors=[];page.on("pageerror",e=>errors.push(e.message));
   await page.goto(base+"index.html#about",{waitUntil:"domcontentloaded",timeout:18000});
   await page.waitForTimeout(600);
   for(const section of ["about","resume","portfolio","blog","contact"]){
     const nav=page.locator('[data-nav-link]',{hasText:section[0].toUpperCase()+section.slice(1)});
     await nav.click({timeout:6000});
     await page.waitForTimeout(240);
     const metrics=await page.evaluate((sec)=>{
       const a=document.querySelector('article[data-page="'+sec+'"]'), n=document.querySelector(".navbar");
       const visibleImg=[...(a?.querySelectorAll("img")||[])].filter(x=>x.getClientRects().length);
       const buttons=[...document.querySelectorAll("button,a[href]")].filter(x=>x.getClientRects().length);
       const box=e=>{const r=e?.getBoundingClientRect();return r?{top:Math.round(r.top),bottom:Math.round(r.bottom),height:Math.round(r.height)}:null};
       return {
         overflow:document.documentElement.scrollWidth-innerWidth,
         contentVisible:!!a&&getComputedStyle(a).display!=="none",
         nav:box(n),article:box(a),
         projectCards:document.querySelectorAll("#project-list .project-item").length,
         brokenImages:visibleImg.filter(x=>x.complete&&x.naturalWidth===0).map(x=>x.src),
         tinyTargets:buttons.filter(x=>{let r=x.getBoundingClientRect();return r.width>0&&r.height>0&&(r.width<35||r.height<32)}).slice(0,6).map(x=>(x.textContent||x.getAttribute("aria-label")||"").slice(0,25)),
         navActive:[...document.querySelectorAll("[data-nav-link].active")].map(x=>x.textContent.trim())
       };
     },section);
     results.push({type:"tab",width,section,...metrics,errors:[...errors]});
     if(width===390||width===1440){
       await page.screenshot({path:path.join(out,String(width)+"-"+section+".jpg"),type:"jpeg",quality:68,fullPage:false,timeout:8000});
       if(width===390&&(section==="about"||section==="contact"))await page.screenshot({path:path.join(out,String(width)+"-"+section+"-full.jpg"),type:"jpeg",quality:57,fullPage:true,timeout:8000});
     }
   }
   if(width===390){
     await page.locator('[data-nav-link]',{hasText:"Portfolio"}).click();
     await page.locator("#project-search").fill("Django");
     const found=await page.locator("#project-list .project-item.active").count();
     results.push({type:"interaction",section:"search Django",count:found});
     await page.locator("#project-search").fill("nomatch12345");
     const empty=await page.locator("#project-empty").isVisible();
     results.push({type:"interaction",section:"empty-state",visible:empty});
     await page.locator("#reset-projects").click();
     const cleared=await page.locator("#project-list .project-item.active").count();
     results.push({type:"interaction",section:"reset",count:cleared});
     await page.locator("#project-more").click();
     const afterMore=await page.locator("#project-list .project-item.active").count();
     results.push({type:"interaction",section:"show-more",count:afterMore});
   }
   await page.close();
 }
 for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:width===390?812:920}});
   const errors=[];page.on("pageerror",e=>errors.push(e.message));
   for(const [key,url] of [
     ["case",base+"project-detail.html?slug=clara-ai-platform"],
     ["article",base+"blog.html?slug=reliable-retrieval-ai-applications"],
     ["resume-print",base+"resume.html"],
     ["login",base+"login.html"],
     ["admin",base+"admin.html"]
   ]){
     try{
       await page.goto(url,{waitUntil:"domcontentloaded",timeout:18000});
       if(key==="case")await page.waitForFunction(()=>document.querySelector("#project-title")?.textContent?.includes("Clara AI Platform"),null,{timeout:4500});
       if(key==="article")await page.waitForFunction(()=>document.querySelector("#article-body")?.hidden===false,null,{timeout:4500});
       if(key==="resume-print")await page.waitForFunction(()=>document.querySelector("#resume-experience")?.children.length>0,null,{timeout:4500});
       await page.waitForTimeout(180);
     }catch(e){errors.push(key+": "+e.message.slice(0,140))}
     const metrics=await page.evaluate(()=>({
       overflow:document.documentElement.scrollWidth-innerWidth,
       heading:document.querySelector("h1")?.textContent?.slice(0,95),
       brokenImages:[...document.querySelectorAll("img")].filter(x=>x.getClientRects().length&&x.complete&&x.naturalWidth===0).map(x=>x.src).slice(0,5),
       title:document.title
     }));
     results.push({type:"standalone",width,section:key,...metrics,errors:[...errors]});
     await page.screenshot({path:path.join(out,String(width)+"-"+key+".jpg"),type:"jpeg",quality:68,fullPage:false,timeout:8000});
   }
   await page.close();
 }
 const detailsPage=await browser.newPage({viewport:{width:1200,height:820}});
 const detailErrors=[];detailsPage.on("pageerror",e=>detailErrors.push(e.message));
 for(const item of data.portfolio.projects){
   let ok=false;
   try{
     await detailsPage.goto(base+"project-detail.html?slug="+item.slug,{waitUntil:"domcontentloaded",timeout:13000});
     await detailsPage.waitForFunction((title)=>document.querySelector("#project-title")?.textContent===title,item.title,{timeout:3500});
     ok=await detailsPage.locator(".related-card").count()>0;
   }catch(e){detailErrors.push(item.slug+": "+e.message.slice(0,100))}
   results.push({type:"case",slug:item.slug,ok});
 }
 for(const item of data.blog.posts){
   let ok=false;
   try{
     await detailsPage.goto(base+"blog.html?slug="+item.slug,{waitUntil:"domcontentloaded",timeout:13000});
     await detailsPage.waitForFunction((title)=>document.querySelector("#detail-title")?.textContent===title&&document.querySelector("#article-body").hidden===false,item.title,{timeout:3500});
     ok=true;
   }catch(e){detailErrors.push(item.slug+": "+e.message.slice(0,100))}
   results.push({type:"article",slug:item.slug,ok});
 }
 await detailsPage.close();
 const report={phase,date:new Date().toISOString(),results,detailErrors};
 fs.writeFileSync(path.join(out,"report.json"),JSON.stringify(report,null,2));
 const failures=results.filter(r=>r.overflow>1||r.contentVisible===false||r.brokenImages?.length||r.errors?.length||r.ok===false);
 console.log(JSON.stringify({phase,tests:results.length,failures,detailErrors,interaction:results.filter(r=>r.type==="interaction")},null,2));
 await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill());
