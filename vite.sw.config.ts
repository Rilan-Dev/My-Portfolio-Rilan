import {defineConfig} from "vite";
import {readFileSync} from "node:fs";
const manifest=JSON.parse(readFileSync("dist/offline-manifest.json","utf8"));
export default defineConfig({publicDir:false,define:{__OFFLINE_MANIFEST__:JSON.stringify(manifest)},build:{outDir:"dist",emptyOutDir:false,lib:{entry:"src/sw.ts",name:"PortfolioOffline",formats:["iife"],fileName:()=>"sw.js"},minify:true,manifest:false}});
