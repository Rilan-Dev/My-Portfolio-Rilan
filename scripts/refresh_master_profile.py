#!/usr/bin/env python3
"""Build a publishable portfolio snapshot from documented career material (no private HR fields)."""
from __future__ import annotations
import json
from pathlib import Path
from PIL import Image, ImageOps

root=Path("/tmp/portfolio-audit-20261204")
assets=root/"public/assets/images"
optimized=assets/"optimized"
optimized.mkdir(exist_ok=True)

# Only committed, already-used artwork. Shrink both dimensions and bytes.
source_images = {
 "rilan-avator.png": (360, 480),
 "mtton-logo.png": (600, 400),
 "gifplay-logo.png": (600, 400),
 "megzy-logo.png": (600, 400),
 "megzy-user-logo.png": (600, 400),
 "e-store-logo.png": (600, 400),
 "matrimonial-logo.png": (600, 400),
 "rag-logo.jpg": (600, 400),
 "cyberbullying-logo.jpg": (600, 400),
 "sm-system-logo.png": (600, 400),
 "carwataxi-logo.png": (600, 400),
 "nadir-logo.png": (600, 400),
 "twsl-logo.png": (600, 400),
 "fvision-logo.png": (600, 400),
 "star-city-interiors-logo.png": (600, 400),
 "urban-logo.jpg": (600, 400),
}
before=after=0
for name, bounds in source_images.items():
    src=assets/name
    if not src.exists(): continue
    im=Image.open(src)
    # Preserve natural proportions. The CSS provides contained letterboxing.
    im.thumbnail(bounds, Image.Resampling.LANCZOS)
    if im.mode not in ("RGB","RGBA"): im=im.convert("RGBA" if "A" in im.getbands() else "RGB")
    out=optimized/(src.stem+".webp")
    im.save(out, format="WEBP", quality=79, method=6, exact=True)
    before+=src.stat().st_size
    after+=out.stat().st_size
    print("COMPRESS",name,src.stat().st_size,"->",out.stat().st_size,"bytes")
print("IMAGE-SAVINGS",before,after,round((1-after/before)*100,1),"%")

def img(name):
    return "./assets/images/optimized/"+name+".webp"

def project(title,slug,category,summary,image,stack,contribution,features=None,link=None,github=None,label=None,visibility="case-study"):
    entry={
        "title":title,"slug":slug,"category":category,"description":summary,
        "image":image, "technologies":stack,
        "role":contribution,"features":features or [],"visibility":visibility
    }
    if link: entry["link"]=link; entry["linkLabel"]=label or "View platform"
    if github: entry["github"]=github
    return entry

projects=[
 project("Clara AI Platform — Multi-Tenant AI Assistants","clara-ai-platform","ai",
         "Contributions to a multi-tenant AI assistant platform covering knowledge bases, document retrieval, agent workflows, organization access and deployment operations.",
         img("rag-logo"),["Next.js","TypeScript","Python","PostgreSQL","Qdrant","LLM APIs"],
         "AI, full-stack and platform contributions",
         ["Knowledge-base ingestion and RAG workflows","Organizational roles and assistant configuration","API integrations and deployment support"],
         "https://clara.ai.amazetechclans.com","", "View platform (sign-in may be required)"),
 project("SMTS Digital Platforms & Content Management","smts-cms","web development",
         "Responsive business sites and a configurable content-management workflow for project portfolios and digital assets, with separate release environments.",
         "./assets/images/SMTS-logo.svg",["Next.js","TypeScript","Vercel","CMS","CI/CD"],
         "Full-stack and deployment contributions",
         ["Content-management and portfolio workflows","Responsive layouts and reusable UI","UAT and production release processes"]),
 project("AI Comms Agent — Human-in-the-Loop Communications","ai-comms-agent","ai",
         "AI-assisted communication workflows spanning account-connected email, messaging and voice. Work includes safe drafting, approvals and integration reliability.",
         img("rag-logo"),["TypeScript","AI Agents","Gmail APIs","WhatsApp","Voice AI","PostgreSQL"],
         "Product engineering and integrations",
         ["Email summaries and draft workflows","Approval-aware interactions","Voice integration and diagnostics"]),
 project("Nexa Android Assistant — Device Interaction Research","nexa-personal-assistant","applications",
         "Experimental Android-first assistant combining conversational AI, native device controls and explicit user approval for actions. Ongoing development, not presented as a finished consumer product.",
         img("nadir-logo"),["React Native","Expo","TypeScript","Kotlin","Android APIs"],
         "Mobile application and agent-tool development",
         ["Android interface and accessibility actions","Voice and wake-word experimentation","User approvals and safe device operations"],
         github="https://github.com/Rilan-Dev/personal-ai-assistant"),
 project("NexaHub — Omnichannel AI Workflows","nexahub","ai",
         "Messaging-platform architecture for AI-assisted workflows across email and chat channels, including provider configuration and backend integrations.",
         img("rag-logo"),["React","TypeScript","Express","Socket.IO","Prisma","PostgreSQL"],
         "Full-stack and AI workflow contributions",
         ["Omnichannel integration design","Configurable agent workflows","Realtime app and backend orchestration"],
         "https://nexahub.ostechnologies.in",label="View platform (sign-in may be required)"),
 project("Enterprise Data Governance & Quality Suite","enterprise-data-governance","backend",
         "Enterprise discovery, catalog, profiling and governance workflows involving heterogeneous data sources, metadata, tenancy and operational dashboards.",
         img("nadir-logo"),["Django","Python","PostgreSQL","SQL Server","REST APIs","Multi-Tenant SaaS"],
         "Backend API, data workflows and product contributions",
         ["Data discovery and metadata management","Tenant-aware enterprise operations","API and data-quality integrations"]),
 project("EquiTenant — Multi-Tenant SaaS Platform","equitenant","web development",
         "A configurable multi-industry SaaS architecture for tenant onboarding, catalog and RFQ workflows, role-based access and service integration.",
         img("urban-logo"),["Django REST","PostgreSQL","React","TypeScript","Redis"],
         "Backend and web platform contributions",
         ["Tenant and organization separation","Catalog and workflow configuration","Role-based business interfaces"]),
 project("Star City Interiors — Company Website","star-city-interiors","web development",
         "Company website and content presentation improvements with responsive user interfaces, SEO foundations and contact/lead capture flows.",
         img("star-city-interiors-logo"),["Next.js","React","SEO","Responsive UI","Deployment"],
         "Frontend and deployment contributions",
         ["Responsive business pages","Structured project content","Hosting and deployment support"],
         "https://www.starcityinteriors.com",label="Visit company website"),
 project("TWSL — Logistics & Delivery Operations","twsl-logistics","applications",
         "Customer/driver mobile workflows and administration surfaces for delivery operations, status management and backend communication.",
         img("twsl-logo"),["Flutter","Next.js","TypeScript","ASP.NET Core","REST APIs"],
         "Mobile and API integration contributions",
         ["Driver/customer app experiences","Tracking and order status integration","Operational administration interfaces"]),
 project("Matrimonial Platform — Web Application","matrimonial-web","web development",
         "Matrimonial platform functionality for member profiles, authentication, discovery, filters and accessible mobile-first experiences.",
         img("matrimonial-logo"),["Next.js","React","Supabase","Authentication"],
         "Web application contributions",
         ["Member profiles and search workflows","Authentication and account management","Responsive dashboard interfaces"],
         github="https://github.com/Rilan-Dev/Matrimonial-Web-App"),
 project("Cyberbullying Detection — Text & Image Analysis","cyberbullying-ai","ai",
         "Django-backed machine-learning project investigating text and image moderation workflows and API-based classification.",
         img("cyberbullying-logo"),["Python","Django","TensorFlow","Machine Learning","REST APIs"],
         "Backend and ML application contributions",
         ["Text and image classification pipelines","API integrations","Model-serving workflows"],
         github="https://github.com/Rilan-Dev/AI-CyberBulling-Social-App-Backend-Django"),
 project("School Management System","school-management","web development",
         "Web and application workflows for school operations, including role-based administration, student information and backend services.",
         img("sm-system-logo"),["Next.js","TypeScript","Django REST","JWT","Flutter"],
         "Full-stack and mobile application contributions",
         ["Student and staff administration","School operations workflows","Role-based access"],
         github="https://github.com/Rilan-Dev/SM-System-Web"),
 project("Mtton — Student Learning Mobile App","mtton-student-app","applications",
         "Cross-platform educational mobile application with student-facing content and backend integration.",
         img("mtton-logo"),["Flutter","Firebase","Next.js"],
         "Mobile application enhancements and maintenance",
         ["Student content workflows","Mobile app user experience","Backend integration"],
         "https://play.google.com/store/apps/details?id=com.unicode.mttonstudent",label="Google Play listing"),
 project("Mtton — School Administration Interface","mtton-erp","web development",
         "School administration and education management interface built with TypeScript-based web technology.",
         img("mtton-logo"),["Next.js","TypeScript","Firebase"],
         "Web application and maintenance contributions",
         ["Administration workflows","Responsive web interfaces"]),
 project("CarwaTaxi — Ride-Hailing Applications","carwataxi","applications",
         "Android ride-hailing workflows for drivers and passengers, including booking, location tracking and backend API integrations.",
         img("carwataxi-logo"),["Kotlin","Java","Android","REST APIs","Maps"],
         "Mobile development and integration contributions",
         ["Booking and ride workflow interfaces","Location and API integrations","Driver and passenger experiences"]),
 project("Megzy — Admin Platform Maintenance","megzy-admin","web development",
         "Maintenance and integration of a Laravel-based e-commerce administration application.",
         img("megzy-logo"),["Laravel","PHP","MySQL","Web Administration"],
         "Maintenance and deployment contributions",
         ["Administrative operations","Bug fixes and integration support"]),
 project("Megzy — Customer Web Experience","megzy-customer","web development",
         "Customer-facing e-commerce web application improvements and maintenance.",
         img("megzy-user-logo"),["Flutter Web","Laravel","API Integration"],
         "Frontend maintenance contributions",
         ["Cross-platform web experience","API and content integration"]),
 project("EStore — Cross-Platform Commerce","estore-commerce","applications",
         "E-commerce web/mobile development with Flutter and Django-based backend workflows.",
         img("e-store-logo"),["Flutter","Django","REST APIs"],
         "Mobile and backend integrations",
         ["Product and order workflows","API-driven interfaces"]),
 project("Tamil Matrimonial — Mobile Experience","matrimonial-mobile","applications",
         "Flutter mobile experience for matrimonial profile and discovery workflows, integrated with Supabase.",
         img("matrimonial-logo"),["Flutter","Supabase","Authentication"],
         "Mobile application development",
         ["Member profiles","Search and account flows"]),
 project("Document Retrieval & Agentic AI Prototype","rag-agentic-ai","ai",
         "Experimentation with retrieval-augmented generation and agent-oriented automation using Python and full-stack web integration.",
         img("rag-logo"),["Python","Next.js","Django","RAG","LLM APIs"],
         "AI application engineering",
         ["Document search","AI-assisted workflows","Integration with application APIs"]),
 project("Portfolio CMS — Firebase-Backed Editing","portfolio-cms","web development",
         "Personal portfolio content-management implementation with a responsive public site, authenticated editing and data recovery.",
         img("urban-logo"),["JavaScript","Firebase","Firestore","HTML","CSS"],
         "Portfolio owner and development",
         ["Public content and case-study pages","Admin dashboard","Static release and backup workflows"],
         "https://my-portfolio-rilan2025.web.app/",github="https://github.com/Rilan-Dev/My-Portfolio-Rilan",label="View live portfolio"),
 project("ShopCMS — E-Commerce SaaS","shopcms","web development",
         "Multi-tenant storefront and administration workflow with configurable catalogs and subscription-aware organization access.",
         img("urban-logo"),["React","Supabase","Multi-Tenant SaaS","REST APIs"],
         "Enterprise SaaS application contributions",
         ["Tenant onboarding","Storefront configuration","Catalog workflows"],
         "https://bz.amazetechclans.com",label="View platform (sign-in may be required)"),
 project("Nadir — Property & Investment UI","nadir-investment","applications",
         "Flutter interfaces for property investment workflows including account views, portfolio summaries and GraphQL integrations.",
         img("nadir-logo"),["Flutter","GraphQL","Mobile UI"],
         "Mobile and API integration contributions",
         ["Investment account interfaces","Portfolio summaries","GraphQL data integrations"]),
 project("UI-Driven Platform & CMS Tooling","dynamic-ui-and-cms","web development",
         "Work on server-driven interfaces and reusable CMS/editor patterns, including preview, publishing and content workflows.",
         img("urban-logo"),["Next.js","TypeScript","AI Tooling","CMS"],
         "Product UI and tooling contributions",
         ["Preview/publish workflows","Reusable editor architecture","Content and versioning patterns"],
         github="https://github.com/Rilan-Dev/Dynamic-CMS-Editor-AI-Agents-Skill")
]
# Case studies use only supported facts; no fabricated user numbers, satisfaction scores or uptime.
data={
 "contentVersion":20261204,
 "personalInfo":{
  "name":"Mohammed Rilan J",
  "title":"Full-Stack & AI Engineer",
  "avatar":img("rilan-avator"),
  "contacts":[
   {"title":"Email","value":"mohammedrilan.ksa@gmail.com","link":"mailto:mohammedrilan.ksa@gmail.com","icon":"mail-outline","type":"link"},
   {"title":"Phone","value":"+971 58 830 1156","link":"tel:+971588301156","icon":"call-outline","type":"link"},
   {"title":"Location","value":"Dubai, United Arab Emirates","icon":"location-outline","type":"text"}
  ],
  "socialLinks":[
   {"icon":"logo-linkedin","link":"https://www.linkedin.com/in/mohammed-rilan-j-095b5a21a","label":"LinkedIn profile"},
   {"icon":"logo-github","link":"https://github.com/Rilan-Dev","label":"GitHub projects"}
  ]
 },
 "about":{
  "text":[
   "I’m Mohammed Rilan J, a Dubai-based full-stack and AI engineer. I build and maintain web and mobile products, backend APIs and multi-tenant applications—from design and integration through deployment and support.",
   "My background spans Flutter and Android, React/Next.js, Python/Django and enterprise APIs. More recent work focuses on AI applications: retrieval-augmented generation, knowledge-based assistants, model integrations and voice workflows.",
   "I approach software as a product and an engineering system: accessible interfaces, clear API contracts, secure data boundaries, dependable deployments and honest measurement matter more than impressive-sounding metrics."
  ],
  "services":[
   {"title":"Full-stack product engineering","description":"React/Next.js, Django, Laravel and .NET-connected applications with accessible interfaces and clear API contracts.","icon":"./assets/images/icon-dev.svg"},
   {"title":"AI, RAG & agent workflows","description":"LLM service integrations, retrieval pipelines, knowledge assistants and human-approved automation.","icon":"./assets/images/icon-design.svg"},
   {"title":"Flutter & Android","description":"Cross-platform apps, native integrations, mobile UX and backend-connected experiences.","icon":"./assets/images/icon-app.svg"},
   {"title":"SaaS, cloud & deployment","description":"Multi-tenant products, RBAC, Docker/Linux, CI/CD, observability and release support.","icon":"./assets/images/icon-photo.svg"}
  ],
  "testimonials":[],"clients":[]
 },
 "resume":{
  "experience":[
   {"position":"Full Stack & AI Engineer — SMTS Contracting LLC","period":"June 2026 — Present · UAE (remote)","description":"Full-stack web applications, configurable business CMS, UI enhancements, Next.js/Vercel migrations, separated UAT/production environments and deployment operations."},
   {"position":"Full Stack, Mobile & AI Developer — Amaze-Tech Clans Ltd","period":"2023/2024 — June 2026 · India","description":"Client web/mobile applications and API integrations across SaaS, logistics, AI, e-commerce and enterprise systems using Flutter, React/Next.js, Django/Laravel/.NET and Docker-based operations."},
   {"position":"Freelance Mobile & Web Developer","period":"June 2022 — December 2023 · Contract","description":"Android Kotlin/Java, Flutter and web applications with Firebase/MySQL, authentication, API integrations and delivery support; overlaps with salaried work."}
  ],
  "education":[
   {"institution":"Karaikal Polytechnic College of Engineering","period":"2019 — 2022","description":"Diploma in Information Technology · Karaikal, Puducherry, India."}
  ],
  "skills":[
   {"name":"Frontend & mobile","items":["React","Next.js","TypeScript","JavaScript","Flutter","Dart","Kotlin","Android"]},
   {"name":"Backend & APIs","items":["Python","Django REST Framework","Laravel","ASP.NET Core","REST","GraphQL","WebSockets"]},
   {"name":"AI & data","items":["LLM integrations","RAG","AI agents","Voice AI","Qdrant","PostgreSQL","MySQL","Redis"]},
   {"name":"Platform & security","items":["Docker","Linux","Nginx","GitHub Actions","CI/CD","Vercel","Multi-tenancy","RBAC"]}
  ]
 },
 "portfolio":{"categories":[
   {"label":"All projects","value":"all"},
   {"label":"AI & Agents","value":"ai"},
   {"label":"Full-stack / SaaS","value":"web development"},
   {"label":"Mobile","value":"applications"},
   {"label":"Backend & Data","value":"backend"}
 ],"projects":projects},
 "blog":{"posts":[
  {"title":"The value of reliable retrieval in AI applications","slug":"reliable-retrieval-ai-applications","category":"AI Engineering","date":"2026-12-04","image":img("rag-logo"),"excerpt":"A practical approach to building RAG features that can be evaluated and trusted.","content":"# Designing AI retrieval for real applications\n\nIn applied AI engineering, a convincing answer is not enough. A retrieval system must return useful source material, make uncertainty visible and be testable against real questions.\n\n## Start with the source\n\nDefine ingestion boundaries, document ownership and access rules before tuning prompts. Use the same permission checks for retrieved knowledge that your application uses for other data.\n\n## Measure retrieval, not just presentation\n\nCreate a small set of realistic questions. Check source relevance, citation support, answer correctness and latency independently. A stylistically polished answer is not evidence that retrieval worked.\n\n## Make operations visible\n\nRecord the difference between provider time, retrieval time and application processing time. Protect credentials, bound document sizes and preserve error detail in secure logs.\n\nThis is the engineering approach I use when thinking about RAG-enabled product workflows."},
  {"title":"A release checklist for small full-stack teams","slug":"release-checklist-full-stack-teams","category":"Engineering","date":"2026-12-04","image":img("urban-logo"),"excerpt":"Production is a workflow, not just a green deployment badge.","content":"# Shipping responsibly as a small team\n\nA successful build proves that code compiled. It does not prove that a user can complete the core journey.\n\n## Separate test and production configuration\n\nKeep environment variables, service access and database migrations explicit. Verify that preview, staging and production use the correct resources.\n\n## Test what matters to people\n\nCheck keyboard and mobile navigation, images, contact flows, authentication boundaries and realistic slow-network behavior. Use real error states, not only happy-path screenshots.\n\n## Keep a rollback path\n\nRecord the commit, validate the release, retain working artifacts and know how to revert. Public content and configuration deserve the same discipline as application code."},
  {"title":"Responsive UX is more than flexible grids","slug":"responsive-ux-flexible-grids","category":"UI / UX","date":"2026-12-04","image":img("megzy-logo"),"excerpt":"Accessibility, resilience and content hierarchy are core parts of adaptive design.","content":"# Building interfaces that adapt to real people\n\nResponsive layouts must handle text wrapping, keyboard focus, touch targets, unknown content length and slower devices—not just common screen widths.\n\nI start with content hierarchy and semantic HTML, then check mobile navigation and interaction patterns. The interface should work without hover, avoid unexpected motion and preserve visible focus when navigating by keyboard.\n\nI treat remote images as unreliable dependencies: descriptive alternatives, controlled dimensions and local fallbacks keep a page usable during external outages.\n\nFinally, I verify actual browser behavior. A CSS breakpoint is a hypothesis until it has been tested in the interface."}
 ]}
}
for where in ("public/data/exported-portfolio.json","data/exported-portfolio.json"):
 (root/where).write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("DATA-COMPLETE",len(projects),"projects",len(data["blog"]["posts"]),"posts")
