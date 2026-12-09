import {createRoot,hydrateRoot} from "react-dom/client";
import {BrowserRouter} from "react-router-dom";
import App from "./App";
import {resolveRoute} from "./routes";
import "./style.css";
import {collect} from "./analytics";
const root=document.getElementById("root")!;
const route=resolveRoute(location.pathname,location.search);
const app=<BrowserRouter><App/></BrowserRouter>;
// Filtered directory URLs differ from their canonical prerendered HTML.
if(root.hasChildNodes()&&root.dataset.route===route.canonical&&!(route.kind==="work"&&location.search))hydrateRoot(root,app);else createRoot(root).render(app);
try{const nav=navigator as Navigator&{connection?:{saveData?:boolean}};if(!import.meta.env.DEV&&!route.private&&"serviceWorker" in navigator&&!nav.connection?.saveData){const register=()=>{try{if(localStorage.getItem("portfolio-offline-disabled")!=="yes")void navigator.serviceWorker.register("/sw.js").catch(()=>{})}catch{}};if(document.readyState==="complete")register();else window.addEventListener("load",register,{once:true})}}catch{}

collect(route);
