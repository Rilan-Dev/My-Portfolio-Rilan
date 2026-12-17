import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
export const digest=bytes=>createHash("sha256").update(bytes).digest("hex");
export function releaseManifest(root){
 const required=["index.html","work/index.html","ar/work/index.html","sw.js","offline-manifest.json","route-manifest.json","data/exported-portfolio.json"];
 const bundle=fs.readdirSync(path.join(root,"assets")).filter(x=>/\.(js|css)$/.test(x)).sort().map(x=>"assets/"+x);
 if(!bundle.some(x=>x.endsWith(".js"))||!bundle.some(x=>x.endsWith(".css")))throw Error("Missing frontend bundles");
 const files=Object.fromEntries([...required,...bundle].sort().map(file=>[file,digest(fs.readFileSync(path.join(root,file)))]));
 return {schema:1,release:digest(JSON.stringify(files)),files};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const m=releaseManifest("dist");fs.writeFileSync("dist/release.json",JSON.stringify(m,null,2)+"\n");console.log("Release fingerprint",m.release);
}
