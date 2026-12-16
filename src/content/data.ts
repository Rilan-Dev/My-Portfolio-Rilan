import source from "../../data/exported-portfolio.json";
import overviews from "../../data/arabic-overviews.json";
import details from "../../data/arabic-project-details.json";
import articleText from "../../data/arabic-articles.json";
import endpoints from "../../data/project-endpoints.json";
export type Locale="en"|"ar";
export interface Project {slug:string;title:string;category:string;description:string;role:string;image:string;technologies:string[];features:string[];architecture:string[];engineeringNotes:{title:string;text:string}[];evidenceStatus?:string;imageDescription:string;link?:string;linkLabel?:string;github?:string;gallery?:string[];galleryCaption?:string;demoVideo?:string;demoVideoCaption?:string}
export interface Article {slug:string;title:string;category:string;date:string;image:string;excerpt:string;content:string}
export type AccessState="public"|"entry"|"store"|"unavailable"|"case-only";
export type ProjectAccess={state:AccessState;checkedOn?:string;note:string;noteAr:string;links:{url:string;label:string;labelAr:string}[]};
export const projectAccess=(slug:string):ProjectAccess=>(endpoints as Record<string,ProjectAccess>)[slug];
export const data=source;
export const projects:Project[]=source.portfolio.projects;
export const articles:Article[]=source.blog.posts;
const arP=overviews.projects as Record<string,{title:string;summary:string}>;
const arA=overviews.articles as Record<string,{title:string;summary:string}>;
const arD=details as Record<string,{role:string;features:string[];architecture:string[];engineeringNotes:string[];evidence:string}>;
const arT=articleText as Record<string,string>;
const noteLabels=["التحدي الهندسي","منهج التصميم","المفاضلات والتحقق","حدود الأدلة"];
const commonCapture=["لقطة متصفح فعلية للصفحة العامة في 4 ديسمبر 2026. لا يثبت المحتوى التسويقي قدرات الخدمات الخلفية أو مقاييس الإنتاج بصورة مستقلة.","تسجيل صامت للموقع العام والتنقل بالتمرير. لا تظهر بيانات مصادق عليها أو شاشات إدارة خاصة."];
const auditedCaptures=new Set(["smts-cms","equitenant","matrimonial-web","callflow-automation","urban-nexus-website","fvision-landscaping-website","urban-horticulture-website","urban-agriculture-website","technical-documentation-archive"]);
const auditedCaption="لقطة للصفحة العامة أو شاشة تسجيل الدخول في 10 ديسمبر 2026 باستخدام متصفح دون تسجيل دخول. توثق الواجهة الظاهرة فقط؛ لم تُختبر وظائف الخادم أو الادعاءات المعروضة أو العمليات بعد المصادقة بصورة مستقلة.";
const captures:Record<string,string[]>={"dynamic-ui-runtime":["لقطتان دون مصادقة في 10 ديسمبر 2026: الصفحة العامة السابقة وواجهة النطاق المخصص المستعادة، والتي تبلغ عن تعذر الوصول إلى الخادم المنشور.","تسجيل صامت سابق للصفحة العامة دون عمليات بعد المصادقة."],"clara-ai-platform":commonCapture,nexahub:["لقطتان فعليتان دون مصادقة: الأولى للصفحة التسويقية البديلة على Vercel في 10 ديسمبر 2026، والثانية لقطة تاريخية من 4 ديسمبر 2026. لا يثبت المحتوى التسويقي وظائف الخادم بصورة مستقلة.",commonCapture[1]],"ai-comms-agent":["لقطة متصفح فعلية لصفحة تسجيل الدخول الرئيسية في 10 ديسمبر 2026 دون مصادقة. لم يتم الوصول إلى مساحة عمل خاصة أو بيانات عملاء أو مراسلات أو وظائف الصوت.",""],shopcms:commonCapture,"star-city-interiors":["لقطة فعلية لموقع Star City Interiors العام في 4 ديسمبر 2026. تُظهر الواجهة العامة لا وظائف الإدارة الخاصة.","تسجيل صامت للصفحة العامة والتنقل بالتمرير."],"portfolio-cms":["لقطات متصفح فعلية لهذا الإصدار من الموقع المهني وليست شاشات منتجات خارجية.","تسجيل صامت للصفحة الرئيسية والبحث في المشاريع ودراسة البنية."],"fabric-fusion-commerce":["لقطة متصفح فعلية لنموذج TextTiles التجاري العام في 4 ديسمبر 2026. لا ادعاء بإتمام شراء أو دفع.","تسجيل صامت للصفحة العامة والتنقل بالتمرير."]};
export function projectIn(p:Project,lang:Locale):Project {
 if(lang==="en")return p;
 const o=arP[p.slug],d=arD[p.slug];
 return {...p,title:o.title,description:o.summary,role:d.role,features:d.features,architecture:d.architecture,engineeringNotes:d.engineeringNotes.map((text,i)=>({title:noteLabels[i],text})),evidenceStatus:d.evidence,...(auditedCaptures.has(p.slug)?{galleryCaption:auditedCaption,...(p.demoVideo?{demoVideoCaption:"تسجيل صامت قصير للصفحة العامة في 10 ديسمبر 2026. يعرض التنقل أو التمرير فقط؛ دون معاملات أو عمليات بعد المصادقة."}:{})}:captures[p.slug]?{galleryCaption:captures[p.slug][0],demoVideoCaption:captures[p.slug][1]}:{})};
}
export function articleIn(p:Article,lang:Locale):Article{
 return lang==="en"?p:{...p,title:arA[p.slug].title,excerpt:arA[p.slug].summary,content:arT[p.slug]};
}
export function asset(path:string){return path.startsWith("./")?path.slice(1):path}
export const origin="https://portfolio.mohammedrilan-ksa.workers.dev";
export const roles=[
 {id:"ai",title:"AI / Agentic Systems Engineer",ar:"مهندس الذكاء الاصطناعي والوكلاء",summary:"Applied AI engineering with document retrieval, model-provider integration, tool calling, voice workflows and agentic application architecture.",summaryAr:"هندسة الذكاء الاصطناعي التطبيقي واسترجاع المستندات وتكامل مزودي النماذج واستدعاء الأدوات والصوت وبنية الوكلاء.",slugs:["clara-ai-platform","ai-comms-agent","doable-ai-builder","camofox-control-center"],skills:["RAG, LLM APIs, MCP, agent workflows, voice AI, OpenAI, Gemini, Qdrant","TypeScript, Python, React, Next.js, Django, PostgreSQL, Docker"]},
 {id:"fullstack",title:"Full-Stack / SaaS Engineer",ar:"مهندس البرمجيات المتكاملة وSaaS",summary:"Full-stack engineering across React and Next.js applications, backend APIs, multi-tenant business systems, reusable interfaces and release operations.",summaryAr:"هندسة تطبيقات React وNext.js وواجهات البرمجة الخلفية وأنظمة الأعمال متعددة المستأجرين والواجهات القابلة لإعادة الاستخدام والإصدارات.",slugs:["smts-cms","equitenant","talentbridge-platform","dynamic-ui-runtime"],skills:["TypeScript, JavaScript, Python, React, Next.js, HTML, CSS","Django REST Framework, Node.js, PostgreSQL, MySQL, REST, Docker, Git"]},
 {id:"devops",title:"Cloud / DevOps Engineer",ar:"مهندس السحابة وDevOps",summary:"Application deployment and infrastructure engineering, including Docker, Kubernetes, private connectivity, CI/CD, database services and recovery workflows.",summaryAr:"نشر التطبيقات وهندسة البنية التحتية باستخدام Docker وKubernetes والاتصال الخاص وCI/CD وخدمات قواعد البيانات والاستعادة.",slugs:["bridgehead-infrastructure","staro-modular-platform","hybrid-kubernetes","data-platform-stack"],skills:["Linux, Docker, Kubernetes, WireGuard, Tailscale, Cloudflare, Nginx","Jenkins, GitHub Actions, Argo CD, PostgreSQL, Redis, Prometheus, Grafana"]},
 {id:"mobile",title:"Mobile / Backend Engineer",ar:"مهندس الجوال والخدمات الخلفية",summary:"Mobile and backend development covering Flutter, Android, API-driven interfaces, enterprise workflows and database integrations.",summaryAr:"تطوير الجوال والخدمات الخلفية باستخدام Flutter وAndroid وواجهات البرمجة وسير الأعمال المؤسسية وتكامل قواعد البيانات.",slugs:["nexa-personal-assistant","twsl-logistics","enterprise-data-governance","sql-server-backup-manager"],skills:["Flutter, Dart, Kotlin, Java, Android, REST, GraphQL","Python, Django, PostgreSQL, SQL Server, MySQL, Firebase, Docker"]}
];
