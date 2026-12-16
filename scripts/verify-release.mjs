import assert from "node:assert/strict";
import fs from "node:fs";
import {digest,releaseManifest} from "./release-manifest.mjs";
const expected=releaseManifest("dist");
assert.deepEqual(JSON.parse(fs.readFileSync("dist/release.json","utf8")),expected);
const hosts=process.argv.slice(2);
if(!hosts.length){console.log("Local release manifest verified",expected.release);process.exit(0)}
for(const host of hosts){
 const origin=new URL(host).origin;
 if(!origin.startsWith("https://"))throw Error("HTTPS required");
 async function read(file){
  const u=new URL("/"+file,origin);u.searchParams.set("release",expected.release);
  const response=await fetch(u,{cache:"no-store",redirect:"follow",signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,200,file);assert.equal(new URL(response.url).origin,origin,file);
  return response;
 }
 const response=await read("release.json");
 assert.match(response.headers.get("content-type")||"",/application\/json/);
 assert.match(response.headers.get("cache-control")||"",/no-store|no-cache/);
 assert.deepEqual(await response.json(),expected,"Release manifest differs");
 for(const [file,hash] of Object.entries(expected.files)){
  const route=file==="index.html"?"":file.endsWith("/index.html")?file.slice(0,-10):file;
  const res=await read(route);
  if(file==="sw.js")assert.match(res.headers.get("cache-control")||"",/no-store|no-cache|max-age=0(?:,|$)/);
  assert.equal(digest(Buffer.from(await res.arrayBuffer())),hash,origin+"/"+file);
 }
 console.log("PASS",origin,expected.release,Object.keys(expected.files).length,"files");
}
