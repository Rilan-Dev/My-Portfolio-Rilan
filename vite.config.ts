import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({isSsrBuild,isPreview})=>({
 plugins:[react()],
 appType:isPreview?"mpa":"spa",
 build:{
  outDir:"dist",emptyOutDir:true,manifest:!isSsrBuild,copyPublicDir:!isSsrBuild,
  ...(isSsrBuild?{}:{rolldownOptions:{output:{codeSplitting:{groups:[
   {name:"vendor",test:/node_modules/},
   {name:"content",test:/\/data\/.*\.json$/}
  ]}}}})
 }
}));
