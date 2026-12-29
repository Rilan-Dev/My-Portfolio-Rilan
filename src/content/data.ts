import source from "../../data/exported-portfolio.json";
import overviews from "../../data/arabic-overviews.json";
import details from "../../data/arabic-project-details.json";
import articleText from "../../data/arabic-articles.json";
import endpoints from "../../data/project-endpoints.json";
import provenance from "../../data/project-media-provenance.json";
import review from "../../data/project-source-review.json";
export type Locale="en"|"ar";
export interface Project {slug:string;title:string;category:string;description:string;role:string;problem?:string;outcome?:string;image:string;technologies:string[];features:string[];architecture:string[];engineeringNotes:{title:string;text:string}[];evidenceStatus?:string;imageDescription:string;link?:string;linkLabel?:string;github?:string;gallery?:string[];galleryCaption?:string;demoVideo?:string;demoVideoCaption?:string}
export interface Article {slug:string;title:string;category:string;date:string;image:string;excerpt:string;content:string}
export type AccessState="public"|"entry"|"store"|"unavailable"|"case-only";
export type ProjectAccess={state:AccessState;checkedOn?:string;note:string;noteAr:string;links:{url:string;label:string;labelAr:string}[]};
export const projectAccess=(slug:string):ProjectAccess=>(endpoints as Record<string,ProjectAccess>)[slug];
export const projectMedia=(slug:string)=>(provenance as Record<string,{url:string;finalUrl:string;title:string;image:string;video:string;capturedOn:string;scope:string}>)[slug];
export const projectSourceReview=(slug:string)=>(review as Record<string,{status:string;checkedOn?:string;areas:string[]}>)[slug];
export const data=source;
export const projects:Project[]=source.portfolio.projects;
export const articles:Article[]=source.blog.posts;
const arP=overviews.projects as Record<string,{title:string;summary:string}>;
const arA=overviews.articles as Record<string,{title:string;summary:string}>;
const arD=details as Record<string,{role:string;problem?:string;outcome?:string;features:string[];architecture:string[];engineeringNotes:string[];evidence:string}>;
const arT=articleText as Record<string,string>;
const noteLabels=["التحدي الهندسي","منهج التصميم","المفاضلات والتحقق","حدود الأدلة"];
export function projectIn(p:Project,lang:Locale):Project {
 if(lang==="en")return p;
 const o=arP[p.slug],d=arD[p.slug];
 return {...p,title:o.title,description:o.summary,role:d.role,features:d.features,architecture:d.architecture,engineeringNotes:d.engineeringNotes.map((text,i)=>({title:noteLabels[i],text})),evidenceStatus:d.evidence,...(d.problem?{problem:d.problem}:{}),...(d.outcome?{outcome:d.outcome}:{}),...(projectMedia(p.slug)?{galleryCaption:"لقطة متصفح حقيقية من الموقع الرئيسي دون مصادقة في 22 ديسمبر 2026. تعرض الواجهة العامة فقط؛ لم تُعتمد الادعاءات التسويقية أو الوظائف بعد المصادقة.",demoVideoCaption:"تسجيل صامت من الموقع الرئيسي نفسه والتنقل بالتمرير فقط؛ دون مصادقة أو بيانات خاصة أو معاملات أو إجراءات فعلية للوكيل."}:{})};
}
export function articleIn(p:Article,lang:Locale):Article{
 return lang==="en"?p:{...p,title:arA[p.slug].title,excerpt:arA[p.slug].summary,content:arT[p.slug]};
}
export function asset(path:string){return path.startsWith("./")?path.slice(1):path}
export const origin="https://portfolio.mohammedrilan-ksa.workers.dev";
/** Flagship case studies shown in the home showcase, in presentation order. */
export const FLAGSHIPS=["nexahub","ai-comms-agent","clara-ai-platform","smts-cms","camofox-control-center","carwataxi"] as const;
export const roles=[
 {id:"ai",title:"AI / Agentic Systems Engineer",ar:"مهندس الذكاء الاصطناعي والوكلاء",summary:"Applied AI engineering with document retrieval, model-provider integration, tool calling, voice workflows and agentic application architecture.",summaryAr:"هندسة الذكاء الاصطناعي التطبيقي واسترجاع المستندات وتكامل مزودي النماذج واستدعاء الأدوات والصوت وبنية الوكلاء.",slugs:["clara-ai-platform","ai-comms-agent","doable-ai-builder","camofox-control-center"],skills:["RAG, LLM APIs, MCP, agent workflows, voice AI, OpenAI, Gemini, Qdrant","TypeScript, Python, React, Next.js, Django, PostgreSQL, Docker"]},
 {id:"fullstack",title:"Full-Stack / SaaS Engineer",ar:"مهندس البرمجيات المتكاملة وSaaS",summary:"Full-stack engineering across React and Next.js applications, backend APIs, multi-tenant business systems, reusable interfaces and release operations.",summaryAr:"هندسة تطبيقات React وNext.js وواجهات البرمجة الخلفية وأنظمة الأعمال متعددة المستأجرين والواجهات القابلة لإعادة الاستخدام والإصدارات.",slugs:["smts-cms","equitenant","talentbridge-platform","dynamic-ui-runtime"],skills:["TypeScript, JavaScript, Python, React, Next.js, HTML, CSS","Django REST Framework, Node.js, PostgreSQL, MySQL, REST, Docker, Git"]},
 {id:"devops",title:"Cloud / DevOps Engineer",ar:"مهندس السحابة وDevOps",summary:"Application deployment and infrastructure engineering, including Docker, Kubernetes, private connectivity, CI/CD, database services and recovery workflows.",summaryAr:"نشر التطبيقات وهندسة البنية التحتية باستخدام Docker وKubernetes والاتصال الخاص وCI/CD وخدمات قواعد البيانات والاستعادة.",slugs:["bridgehead-infrastructure","staro-modular-platform","hybrid-kubernetes","data-platform-stack"],skills:["Linux, Docker, Kubernetes, WireGuard, Tailscale, Cloudflare, Nginx","Jenkins, GitHub Actions, Argo CD, PostgreSQL, Redis, Prometheus, Grafana"]},
 {id:"mobile",title:"Mobile / Backend Engineer",ar:"مهندس الجوال والخدمات الخلفية",summary:"Mobile and backend development covering Flutter, Android, API-driven interfaces, enterprise workflows and database integrations.",summaryAr:"تطوير الجوال والخدمات الخلفية باستخدام Flutter وAndroid وواجهات البرمجة وسير الأعمال المؤسسية وتكامل قواعد البيانات.",slugs:["nexa-personal-assistant","twsl-logistics","enterprise-data-governance","sql-server-backup-manager"],skills:["Flutter, Dart, Kotlin, Java, Android, REST, GraphQL","Python, Django, PostgreSQL, SQL Server, MySQL, Firebase, Docker"]}
];
