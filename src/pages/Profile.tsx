import {Fragment} from "react";
import {asset, data, projects, articles, roles, projectIn, projectAccess, origin} from "../content/data";
import {profile} from "../content/locale";
import {LocalLink, useLocale} from "../components/Locale";
import {Intro, Tags, ProjectCard, ArticleCard, Section, ContactLinks} from "../components/Common";

function Experience() {
  const {lang, t} = useLocale();
  const p = profile(lang);
  return (
    <Section title={t("Experience", "الخبرة المهنية")}>
      <div className="timeline">
        {p.experience.map(x => (
          <article key={x.position}>
            <h3>{x.position}</h3>
            <p className="muted">{x.period}</p>
            <p>{x.description}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Skills() {
  const {lang, t} = useLocale();
  return (
    <Section title={t("Technical expertise", "الخبرات التقنية")}>
      <div className="tiles">
        {profile(lang).skills.map(s => (
          <article key={s.name} className="tile" style={{padding: "20px 22px"}}>
            <h3>{s.name}</h3>
            <Tags items={s.items}/>
          </article>
        ))}
      </div>
    </Section>
  );
}

const LIVE_PRODUCT_SLUGS = ["clara-ai-platform", "camofox-control-center", "bridgehead-infrastructure", "nexahub", "dynamic-ui-runtime"];

function HostLink({url}: {url: string}) {
  return <span dir="ltr">{new URL(url).hostname.split(".").map((part, i, arr) => <Fragment key={i}>{part}{i < arr.length - 1 ? <>.<wbr/></> : null}</Fragment>)}</span>;
}

function LiveProducts() {
  const {lang, t} = useLocale();
  const items = LIVE_PRODUCT_SLUGS.map(slug => {
    const p = projectIn(projects.find(x => x.slug === slug)!, lang);
    const access = projectAccess(slug);
    const primary = access?.links.find(l => l.label === "Primary website");
    const parts = p.title.split(" — ");
    return {slug, p, primary, name: parts[0], tagline: parts[1] || ""};
  }).filter(x => x.primary);
  return (
    <Section title={t("Live products", "منتجات تعمل الآن")}>
      <p className="muted" style={{maxWidth: "86ch"}}>{t(
        "These products run on their own primary domains today. Unauthenticated public pages; full evidence and scope limits are documented on each case page.",
        "تعمل هذه المنتجات اليوم على نطاقاتها الرئيسية. صفحات عامة دون مصادقة؛ الأدلة وحدود النطاق موثقة في صفحة كل حالة."
      )}</p>
      <div className="tiles product-tiles">
        {items.map(({slug, p, primary, name, tagline}) => (
          <article className="tile product-tile" key={slug} data-reveal style={{padding: "22px 24px"}}>
            <div className="tile-body" style={{padding: 0}}>
              <p className="eyebrow">{t("Live product", "منتج يعمل")}</p>
              <h3><LocalLink to={"/work/" + slug}>{name}</LocalLink></h3>
              {tagline && <p className="muted product-tagline">{tagline}</p>}
              <div className="actions" style={{marginTop: 10}}>
                <a className="card-visit" style={{fontSize: 12}} href={primary!.url} target="_blank" rel="noreferrer">{lang === "ar" ? primary!.labelAr : primary!.label}: <HostLink url={primary!.url}/> ↗</a>
                <LocalLink className="text-link" to={"/work/" + slug}>{t("Case study", "دراسة الحالة")}</LocalLink>
              </div>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function Hire() {
  const {lang, t} = useLocale();
  const p = profile(lang);
  const facts: [string, string][] = [
    [t("Location", "الموقع"), t("Dubai, UAE", "دبي، الإمارات")],
    [t("Languages", "اللغات"), t("English · Arabic", "العربية · الإنجليزية")],
    [t("Availability", "التوفر"), t("Open to opportunities", "متاح للفرص")],
    [t("Engineering tracks", "المسارات الهندسية"), t("AI · Full-stack · Cloud · Mobile", "ذكاء اصطناعي · متكاملة · سحابة · جوال")],
  ];
  return <>
    <Intro eyebrow={t("Open to engineering opportunities · Dubai", "متاح للفرص الهندسية · دبي")} title={p.name} description={p.title}/>
    <p className="lead hire-lead">{t(
      "I design and ship production AI platforms, multi-tenant SaaS and the infrastructure that runs them — agentic assistants and retrieval systems, enterprise content platforms, and Kubernetes-based delivery. Bilingual English/Arabic, based in Dubai, open to full-stack, applied AI and platform engineering roles.",
      "أصمّم وأطلق منصات ذكاء اصطناعي إنتاجية وأنظمة SaaS متعددة المستأجرين والبنية التحتية التي تشغّلها — مساعدون وكلاء وأنظمة استرجاع، ومنصات محتوى مؤسسية، وتسليم عبر Kubernetes. ثنائي اللغة عربي/إنجليزي، مقيم في دبي، متاح لأدوار هندسة البرمجيات المتكاملة والذكاء الاصطناعي التطبيقي والمنصات."
    )}</p>
    <div className="hire-facts">
      {facts.map(([k, v]) => <div key={k}><span>{k}</span><strong>{v}</strong></div>)}
    </div>
    <div className="actions">
      <LocalLink className="primary" to="/resume-ats">{t("View ATS-friendly CV", "عرض السيرة الذاتية")}</LocalLink>
      <a href="/downloads/mohammed-rilan-cv.pdf" download>{t("Download PDF CV", "تنزيل السيرة PDF")}</a>
      <a href="/downloads/mohammed-rilan-cv.txt" download>{t("Download text CV", "تنزيل السيرة النصية")}</a>
    </div>
    <ContactLinks demotePrimary/>
    <LiveProducts/>
    <Experience/>
    <Section title={t("Role-specific CVs", "سير ذاتية حسب الدور")}>
      <div className="tiles">
        {roles.map(r => (
          <article className="tile" key={r.id} style={{padding: "22px 24px"}}>
            <h3><LocalLink to={"/cv/" + r.id}>{lang === "ar" ? r.ar : r.title}</LocalLink></h3>
            <p>{lang === "ar" ? r.summaryAr : r.summary}</p>
            <div className="actions" style={{marginTop: 12}}>
              <a href={"/downloads/mohammed-rilan-" + r.id + "-cv.pdf"} download>{t("PDF CV (English)", "السيرة PDF بالإنجليزية")}</a>
              <LocalLink className="text-link" to={"/cv/" + r.id}>{t("View online", "عرض عبر الويب")}</LocalLink>
            </div>
          </article>
        ))}
      </div>
    </Section>
    {roles.map(r => (
      <Section key={r.id} title={lang === "ar" ? r.ar : r.title}>
        <div className="tiles">
          {r.slugs.map(s => <ProjectCard key={s} project={projects.find(x => x.slug === s)!}/>)}
        </div>
      </Section>
    ))}
    <ContactLinks demotePrimary/>
  </>;
}

export function Resume() {
  const {lang, t} = useLocale();
  const p = profile(lang);
  return <>
    <Intro eyebrow={t("Professional profile", "الملف المهني")} title={p.name} description={p.title}/>
    <div className="actions">
      <LocalLink className="primary" to="/resume-ats">{t("ATS-friendly CV", "سيرة ذاتية نصية")}</LocalLink>
      <a href="/downloads/mohammed-rilan-cv.pdf" download>{t("Download PDF", "تنزيل PDF")}</a>
      <button onClick={() => window.print()}>{t("Print / Save as PDF", "طباعة / حفظ PDF")}</button>
      <LocalLink to="/hire">{t("Recruiter overview", "نظرة عامة للتوظيف")}</LocalLink>
    </div>
    <Section title={t("Professional summary", "الملخص المهني")}>{p.about.map(x => <p key={x}>{x}</p>)}</Section>
    <Experience/>
    <Section title={t("Selected engineering work", "أعمال هندسية مختارة")}>
      <div className="tiles">{projects.slice(0, 8).map(x => <ProjectCard key={x.slug} project={x}/>)}</div>
    </Section>
    <Skills/>
    <Section title={t("Education", "التعليم")}>
      {p.education.map(x => (
        <article key={x.institution}>
          <h3>{x.institution}</h3>
          <p className="muted">{x.period}</p>
          <p>{x.description}</p>
        </article>
      ))}
    </Section>
  </>;
}

export function CV({id}: {id: string}) {
  const {lang, t} = useLocale();
  const p = profile(lang);
  const role = roles.find(x => x.id === id);
  const stem = "mohammed-rilan" + (role ? "-" + role.id : "") + "-cv";
  const selected = role?.slugs || ["clara-ai-platform", "ai-comms-agent", "smts-cms", "enterprise-data-governance", "staro-modular-platform"];
  return <>
    <div className="actions cv-actions">
      <a className="primary" href={"/downloads/" + stem + ".pdf"} download>{t("Download English PDF", "تنزيل PDF بالإنجليزية")}</a>
      <a href={"/downloads/" + stem + ".txt"} download>{t("Download English text", "تنزيل النص بالإنجليزية")}</a>
      <button onClick={() => window.print()}>{t("Print", "طباعة")}</button>
      <LocalLink to="/hire">{t("Recruiter overview", "نظرة عامة للتوظيف")}</LocalLink>
    </div>
    <article className="cv cv-adjacent">
      <h1>{p.name}</h1>
      <p className="cv-role">{role ? (lang === "ar" ? role.ar : role.title) : p.title}</p>
      <p className="cv-contact" dir="ltr">{data.personalInfo.contacts.slice(0, 2).map(x => x.value).join(" · ")} · {p.location}</p>
      <p className="cv-contact"><a href={origin}>{origin.replace("https://", "")}</a> · <a href="https://github.com/Rilan-Dev">github.com/Rilan-Dev</a></p>
      <h2>{t("Professional summary", "الملخص المهني")}</h2>
      <p>{role ? (lang === "ar" ? role.summaryAr : role.summary) : t(
        "Full-stack and AI engineer based in Dubai, UAE. Experience in web and mobile applications, backend APIs, applied AI and retrieval, enterprise data workflows and container-based deployment.",
        "مهندس برمجيات متكاملة وذكاء اصطناعي مقيم في دبي. خبرة في تطبيقات الويب والجوال وواجهات البرمجة والذكاء الاصطناعي والاسترجاع وسير البيانات المؤسسية والنشر بالحاويات."
      )}</p>
      <h2>{t("Experience", "الخبرة المهنية")}</h2>
      {p.experience.map(x => (
        <div key={x.position}>
          <h3>{x.position}</h3>
          <p className="cv-date">{x.period}</p>
          <p>{x.description}</p>
        </div>
      ))}
      <h2>{t("Selected engineering work", "أعمال هندسية مختارة")}</h2>
      {selected.map(s => {
        const x = projectIn(projects.find(x => x.slug === s)!, lang);
        return <p key={s}><strong>{x.title}</strong> — {x.role}. {x.features.slice(0, 2).join("; ")}.</p>;
      })}
      <h2>{t("Technical skills", "المهارات التقنية")}</h2>
      {role ? role.skills.map(x => <p key={x} dir="ltr">{x}</p>) : [
        ["Languages / frontend", "اللغات والواجهة", "TypeScript, JavaScript, Python, Dart, Kotlin, Java, React, Next.js, Flutter"],
        ["Backend / data", "الخدمات الخلفية والبيانات", "Django REST Framework, Node.js, REST, PostgreSQL, MySQL, SQL Server, Redis, Qdrant"],
        ["AI / integration", "الذكاء الاصطناعي والتكامل", "RAG, LLM APIs, model providers, MCP, tool calling, voice integration"],
        ["Infrastructure", "البنية التحتية", "Docker, Linux, Kubernetes, Git, CI/CD, Cloudflare, Jenkins, GitHub Actions"],
      ].map(x => <p key={x[0]}><strong>{t(x[0], x[1])}: </strong>{x[2]}</p>)}
      <h2>{t("Education", "التعليم")}</h2>
      {p.education.map(x => <p key={x.institution}><strong>{x.institution}</strong> · {x.period}<br/>{x.description}</p>)}
    </article>
  </>;
}
