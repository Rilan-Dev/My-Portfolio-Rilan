import {createRoot,hydrateRoot} from "react-dom/client";
import {BrowserRouter} from "react-router-dom";
import App from "./App";
import {resolveRoute} from "./routes";
import "./style.css";
import {collect} from "./analytics";
const root=document.getElementById("root")!;
const route=resolveRoute(location.pathname,location.search);
const app=<BrowserRouter><App/></BrowserRouter>;
if(root.hasChildNodes()&&root.dataset.route===route.canonical)hydrateRoot(root,app);else createRoot(root).render(app);
try{const nav=navigator as Navigator&{connection?:{saveData?:boolean}};if(!import.meta.env.DEV&&!route.private&&"serviceWorker" in navigator&&!nav.connection?.saveData&&localStorage.getItem("portfolio-offline-disabled")!=="yes")window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}),{once:true})}catch{}

collect(route);
