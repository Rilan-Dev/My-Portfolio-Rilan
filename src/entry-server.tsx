import {renderToString} from "react-dom/server";
import {StaticRouter} from "react-router-dom";
import App from "./App";
export {pagePaths,resolveRoute,metadata,href,pageHead} from "./routes";
export function render(path:string){return renderToString(<StaticRouter location={path}><App/></StaticRouter>)}
