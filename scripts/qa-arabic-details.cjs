const {chromium}=require(process.env.PLAYWRIGHT_MODULE_PATH||"playwright"),assert=require("node:assert/strict"),fs=require("node:fs"),{spawn}=require("node:child_process");
const port=18805,base=process.env.QA_BASE||"http://127.0.0.1:"+port;
const server=process.env.QA_BASE?null:spawn("python3",["-m","http.server",String(port),"--bind","127.0.0.1","--directory","public"],{stdio:"ignore"});
const local=path=>process.env.QA_BASE?path.replace(/index[.]html$/,"").replace(/[.]html$/,""):path;
(async()=>{if(server)await new Promise(r=>setTimeout(r,700));const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),args:["--no-sandbox"]});const report=[];try{
const data=JSON.parse(fs.readFileSync("public/data/exported-portfolio.json"));
const pages=[...data.portfolio.projects.map(x=>({path:"/ar/work/"+x.slug+".html",type:"project",x})),...data.blog.posts.map(x=>({path:"/ar/notes/"+x.slug+".html",type:"article",x})),...["/ar/index.html","/ar/work/index.html","/ar/notes/index.html"].map(path=>({path,type:"directory"}))];
const ctx=await b.newContext({viewport:{width:360,height:800},javaScriptEnabled:false});
await Promise.all(Array.from({length:5},async(_,i)=>{const p=await ctx.newPage();for(const item of pages.filter((x,n)=>n%5===i)){
 const r=await p.goto(base+local(item.path),{waitUntil:"domcontentloaded",timeout:15000});assert.ok(r.ok(),item.path);assert.equal(await p.locator("html").getAttribute("lang"),"ar");assert.equal(await p.locator("html").getAttribute("dir"),"rtl");assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1,item.path+" overflow");
 if(item.type==="project"){assert.equal(await p.locator(".flow summary").count(),item.x.architecture.length);assert.equal(await p.locator("main h3").count(),item.x.engineeringNotes.length);assert.equal(await p.locator(".flow li").count(),item.x.architecture.length);await p.locator(".flow summary").first().click();assert.equal(await p.locator(".flow details[open]").count(),1)}
 if(item.type==="article"){const h=item.x.content.split("\n").filter(x=>x.startsWith("## ")).length;assert.equal(await p.locator("article.reading h2").count(),h);assert.ok((await p.locator("article.reading").innerText()).length>500)}
 report.push({path:item.path,ok:true});
}await p.close()}));await ctx.close();
if(process.env.AXE_PATH){const p=await b.newPage({viewport:{width:390,height:844}});for(const path of ["/ar/work/clara-ai-platform.html","/ar/notes/provider-adapters.html","/ar/work/index.html","/ar/notes/index.html"]){await p.goto(base+local(path));await p.addScriptTag({path:process.env.AXE_PATH});const v=await p.evaluate(async()=>{const r=await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});return r.violations.map(x=>x.id)});assert.deepEqual(v,[]);report.push({path,axe:true,ok:true})}await p.close()}
}finally{await b.close();fs.mkdirSync("qa",{recursive:true});fs.writeFileSync("qa/phase9-arabic.json",JSON.stringify(report,null,2));console.log("PASS",report.length,"checks")}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server?.kill());
