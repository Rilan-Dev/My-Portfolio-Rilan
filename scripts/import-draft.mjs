import fs from "node:fs";
import {spawnSync} from "node:child_process";
import assert from "node:assert/strict";
const file=process.argv[2];
if(!file||!process.argv.includes("--apply")){console.error("Usage: node scripts/import-draft.mjs /path/to/portfolio-draft.json --apply");process.exit(2)}
const files=["public/data/exported-portfolio.json","data/exported-portfolio.json"];
const previous=files.map(f=>fs.readFileSync(f));
const d=JSON.parse(fs.readFileSync(file,"utf8")),old=JSON.parse(previous[0]);
assert.deepEqual(Object.keys(d).sort(),Object.keys(old).sort(),"Unexpected snapshot root");
for(const [a,b] of [[d.portfolio.projects,old.portfolio.projects],[d.blog.posts,old.blog.posts]]){assert.ok(Array.isArray(a));assert.deepEqual(a.map(x=>x.slug),b.map(x=>x.slug),"Draft import must preserve entries and order");}
function walk(v){if(!v||typeof v!=="object")return;for(const [k,x] of Object.entries(v)){assert.ok(!/^(password|secret|apiKey|accessToken|refreshToken|privateKey|passport|salary|visa)$/i.test(k),"Sensitive field "+k);walk(x)}}
walk(d);
function run(...args){const p=spawnSync(process.execPath,args,{stdio:"inherit"});if(p.status!==0)throw Error("Validation command failed: "+args.join(" "))}
try{for(const f of files)fs.writeFileSync(f,JSON.stringify(d,null,2)+"\n");run("scripts/generate-static-pages.mjs");run("scripts/validate-portfolio.mjs");run("scripts/check-content-integrity.mjs");run("scripts/generate-static-pages.mjs","--check");console.log("Draft imported locally. Review git diff, regenerate PDFs if applicable, commit and submit a pull request. No network publication performed.")}
catch(e){files.forEach((f,i)=>fs.writeFileSync(f,previous[i]));run("scripts/generate-static-pages.mjs");console.error("Import rolled back:",e.message);process.exitCode=1}

