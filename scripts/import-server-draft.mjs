import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";
import assert from "node:assert/strict";
import {validDraft} from "../worker/cms.mjs";
const [file,collection,slug]=process.argv.slice(2);
assert.ok(file&&["projects","posts"].includes(collection)&&/^[a-z0-9-]{1,100}$/.test(slug||"")&&process.argv.includes("--apply"),"Usage: node scripts/import-server-draft.mjs result.json projects|posts slug --apply");
const result=JSON.parse(fs.readFileSync(file,"utf8"));
assert.ok(Number.isInteger(result.revision)&&result.revision>0&&validDraft(collection,slug,result.draft),"Invalid draft result");
const snapshot=JSON.parse(fs.readFileSync("public/data/exported-portfolio.json","utf8"));
const entries=collection==="projects"?snapshot.portfolio.projects:snapshot.blog.posts;
const index=entries.findIndex(x=>x.slug===slug);assert.ok(index>=0,"Unknown entry");
entries[index]={...entries[index],...result.draft};
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"portfolio-draft-"));
try{const f=path.join(tmp,"snapshot.json");fs.writeFileSync(f,JSON.stringify(snapshot));const p=spawnSync(process.execPath,["scripts/import-draft.mjs",f,"--apply"],{stdio:"inherit"});assert.equal(p.status,0,"Import failed");}finally{fs.rmSync(tmp,{recursive:true,force:true})}
