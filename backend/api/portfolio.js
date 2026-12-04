import {serve} from "../lib/service.mjs";
import {store} from "../lib/store.mjs";
export default async function handler(req,res){
 const headers=new Headers();for(const [k,v] of Object.entries(req.headers||{}))if(v!==undefined)headers.set(k,Array.isArray(v)?v.join(","):String(v));
 let body;
 if(!["GET","HEAD","OPTIONS"].includes(req.method)){
  if(req.body!==undefined){body=typeof req.body==="string"?req.body:Buffer.isBuffer(req.body)?req.body:JSON.stringify(req.body);if(Buffer.byteLength(body)>20000){res.status(413).json({error:"Payload too large"});return}}
  else{let size=0,parts=[];for await(const chunk of req){size+=chunk.length;if(size>20000){res.status(413).json({error:"Payload too large"});return}parts.push(chunk)}body=Buffer.concat(parts)}
 }
 const result=await serve(new Request(new URL(req.url,"https://portfolio-backend.invalid"),{method:req.method,headers,...(body===undefined?{}:{body})}),store,{rumEnabled:process.env.PORTFOLIO_RUM_ENABLED==="yes"});
 for(const [k,v] of result.headers)res.setHeader(k,v);res.status(result.status);if(result.status===204)return res.end();return res.send(await result.text());
}
