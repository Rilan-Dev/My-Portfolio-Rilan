import { getBundledPortfolio } from "./public-content.js";
const $=(id)=>document.getElementById(id);
function element(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function record(container,title,period,description){
 const section=element("div",undefined,"resume-record");
 section.append(element("h3",title));
 if(period)section.append(element("time",period));
 if(description)section.append(element("p",description));
 container.append(section);
}
async function init(){
 $("print-resume").addEventListener("click",()=>window.print());
 try{
  const data=await getBundledPortfolio();
  $("resume-name").textContent=data.personalInfo.name;
  $("resume-role").textContent=data.personalInfo.title;
  const row=$("resume-contact");row.replaceChildren();
  for(const contact of data.personalInfo.contacts){
   if(contact.title==="Email"||contact.title==="Phone"){
    const a=element("a",contact.value);
    a.href=contact.link;
    row.append(a);
   }else if(contact.title==="Location"){row.append(element("span",contact.value))}
  }
  const linkedin=element("a","LinkedIn");
  linkedin.href="https://www.linkedin.com/in/mohammed-rilan-j-095b5a21a";linkedin.rel="noopener noreferrer";row.append(linkedin);
  const github=element("a","GitHub");
  github.href="https://github.com/Rilan-Dev";github.rel="noopener noreferrer";row.append(github);
  for(const p of data.about.text)$("resume-summary").append(element("p",p));
  for(const exp of data.resume.experience)record($("resume-experience"),exp.position,exp.period,exp.description);
  const selected=new Set(["clara-ai-platform","smts-cms","ai-comms-agent","twsl-logistics","enterprise-data-governance"]);
  for(const project of data.portfolio.projects.filter(p=>selected.has(p.slug)))
   record($("resume-projects"),project.title,project.role,project.description);
  for(const group of data.resume.skills){
   $("resume-skills").append(element("h3",group.name,"h4"));
   const list=element("div",undefined,"resume-skills");
   for(const skill of group.items)list.append(element("span",skill));
   $("resume-skills").append(list);
  }
  for(const education of data.resume.education)record($("resume-education"),education.institution,education.period,education.description);
 }catch(error){console.error(error);$("resume-error").hidden=false}
}
document.addEventListener("DOMContentLoaded",init);
