import {createContext,useContext,type ReactNode} from "react";
import {Link,type LinkProps} from "react-router-dom";
import type {Locale} from "../content/data";
import {href} from "../routes";
const Context=createContext<Locale>("en");
export function LocaleProvider({lang,children}:{lang:Locale;children:ReactNode}){return <Context.Provider value={lang}>{children}</Context.Provider>}
export function useLocale(){const lang=useContext(Context);return {lang,t:(en:string,ar:string)=>lang==="ar"?ar:en}}
export function LocalLink({to,...props}:Omit<LinkProps,"to">&{to:string}){const {lang}=useLocale();return <Link to={href(to,lang)} {...props}/>}
