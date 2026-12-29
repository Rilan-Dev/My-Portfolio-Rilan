import {useState} from "react";
import {useSearchParams} from "react-router-dom";
import {articles, projects, projectIn, projectMedia, projectSourceReview, articleIn, asset, data, projectAccess, type Project, type Article} from "../content/data";
import {categoryLabel, articleCategory} from "../content/locale";
import {LocalLink, useLocale} from "../components/Locale";
import {Intro, Tags, ProjectCard, ArticleCard, Section, ProjectAccessPanel} from "../components/Common";

export function ProjectDirectory() {
  const {lang, t} = useLocale();
  const [params, setParams] = useSearchParams();
  const rawCat = params.get("category") || "all";
  const cat = data.portfolio.categories.some(c => c.value === rawCat) ? rawCat : "all";
  const query = params.get("q") || "";
  const rawAccess = params.get("access") || "all";
  const availability = ["all", "public", "entry", "evidence", "video", "unavailable", "case"].includes(rawAccess) ? rawAccess : "all";
  const rawSort = params.get("sort") || "all";
  const sort = ["all", "title", "evidence", "live"].includes(rawSort) ? rawSort : "all";
  const change = (key: string, value: string) => setParams(previous => {
    const next = new URLSearchParams(previous);
    if (!value || value === "all" && key !== "q") next.delete(key); else next.set(key, value);
    return next;
  }, {replace: true});
  const setCat = (value: string) => change("category", value);
  const setQuery = (value: string) => change("q", value);
  const setAvailability = (value: string) => change("access", value);
  const q = query.trim().toLocaleLowerCase();
  const publicCount = projects.filter(p => ["public", "store"].includes(projectAccess(p.slug).state)).length;
  const entryCount = projects.filter(p => projectAccess(p.slug).state === "entry").length;
  const evidenceCount = projects.filter(p => p.gallery?.length).length;
  const filters = [
    ["all", t("All work", "جميع الأعمال"), projects.length],
    ["public", t("Public pages & stores", "الصفحات والمتاجر العامة"), publicCount],
    ["entry", t("Application entry", "مدخل التطبيق"), entryCount],
    ["evidence", t("Browser evidence", "أدلة المتصفح"), evidenceCount],
    ["video", t("Recorded demos", "عروض مسجلة"), projects.filter(p => Boolean(p.demoVideo)).length],
    ["unavailable", t("Unavailable demos", "عروض غير متاحة"), projects.filter(p => projectAccess(p.slug).state === "unavailable").length],
    ["case", t("Without public link", "دون رابط عام"), projects.filter(p => !projectAccess(p.slug).links.length).length],
  ] as const;
  const score = (p: Project) => Number(Boolean(p.demoVideo)) * 4 + Number(Boolean(p.gallery?.length)) * 2 + Number(projectAccess(p.slug).links.length > 0);
  const liveScore = (p: Project) => ["public", "store"].includes(projectAccess(p.slug).state) ? 3 : projectAccess(p.slug).state === "entry" ? 2 : projectAccess(p.slug).state === "case-only" ? 1 : 0;
  const filtered = projects.filter(p => {
    const v = projectIn(p, lang);
    const a = projectAccess(p.slug);
    const matches = availability === "all"
      || (availability === "public" && ["public", "store"].includes(a.state))
      || (availability === "entry" && a.state === "entry")
      || (availability === "evidence" && Boolean(p.gallery?.length))
      || (availability === "video" && Boolean(p.demoVideo))
      || (availability === "unavailable" && a.state === "unavailable")
      || (availability === "case" && !a.links.length);
    return matches && (cat === "all" || p.category === cat) && [v.title, v.description, p.title, p.slug, v.role, ...v.technologies, ...v.features, ...v.architecture, ...a.links.flatMap(x => [x.url, x.label, x.labelAr])].join(" ").toLocaleLowerCase().includes(q);
  });
  if (sort === "title") filtered.sort((a, b) => projectIn(a, lang).title.localeCompare(projectIn(b, lang).title, lang));
  else if (sort === "evidence") filtered.sort((a, b) => score(b) - score(a));
  else if (sort === "live") filtered.sort((a, b) => liveScore(b) - liveScore(a));

  return <>
    <Intro
      eyebrow={t("Selected work / evidence", "الأعمال المختارة / الأدلة")}
      title={t("Project directory", "المشاريع التقنية")}
      description={t(projects.length + " documented case studies across software, AI and infrastructure.", projects.length + " دراسة حالة موثقة في البرمجيات والذكاء الاصطناعي والبنية التحتية.")}
    />
    <div className="directory-summary">
      <div><strong>{projects.length}</strong><span>{t("Case studies", "دراسات حالة")}</span></div>
      <div><strong>{publicCount}</strong><span>{t("Public pages / stores checked", "صفحات ومتاجر عامة متحققة")}</span></div>
      <div><strong>{entryCount}</strong><span>{t("Application entry pages", "صفحات مدخل التطبيق")}</span></div>
      <div><strong>{evidenceCount}</strong><span>{t("Cases with browser captures", "دراسات مع لقطات متصفح")}</span></div>
    </div>
    <p className="directory-note">{t(
      "Public-page checks are dated snapshots, not guarantees of uptime or authenticated functionality. Captures can be historical.",
      "التحقق من الصفحات العامة هو توثيق بتاريخ محدد وليس ضماناً للتشغيل أو الوظائف بعد المصادقة. قد تكون اللقطات تاريخية."
    )}</p>
    <div className="filterbar">
      <div>
        <label htmlFor="project-search">{t("Search projects", "البحث في المشاريع")}</label>
        <input id="project-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t("Project, technology or domain", "مشروع أو تقنية أو نطاق")}/>
      </div>
      <div className="directory-sort">
        <label htmlFor="project-sort">{t("Sort by", "الترتيب حسب")}</label>
        <select id="project-sort" value={sort} onChange={e => change("sort", e.target.value)}>
          <option value="all">{t("Selected order", "الترتيب المختار")}</option>
          <option value="title">{t("Project name", "اسم المشروع")}</option>
          <option value="evidence">{t("Most evidence first", "الأكثر توثيقاً أولاً")}</option>
          <option value="live">{t("Public links first", "الروابط العامة أولاً")}</option>
        </select>
      </div>
      <div>
        <p className="filter-row-label" id="category-filters-label">{t("Discipline", "التخصص")}</p>
        <div className="filters" aria-labelledby="category-filters-label" aria-label={t("Project categories", "فئات المشاريع")}>
          {data.portfolio.categories.map(c => <button key={c.value} aria-pressed={cat === c.value} onClick={() => setCat(c.value)}>{categoryLabel(c.value, lang)}</button>)}
        </div>
      </div>
      <div>
        <p className="filter-row-label" id="availability-filters-label">{t("Evidence & availability", "الأدلة والتوافر")}</p>
        <div className="filters availability-filters" aria-labelledby="availability-filters-label" aria-label={t("Availability and evidence", "التوافر والأدلة")}>
          {filters.map(([key, label, count]) => <button key={key} data-access-filter={key} aria-pressed={availability === key} onClick={() => setAvailability(key)}>{label} <span className="filter-count">{count}</span></button>)}
        </div>
      </div>
    </div>
    <h2 className="sr-heading">{t("Results", "النتائج")}</h2>
    <div className="directory-results">
      <p className="muted" role="status">{filtered.length} {t("projects", "مشروع")}</p>
      {(cat !== "all" || query || availability !== "all" || sort !== "all") && (
        <button type="button" className="reset-filters" onClick={() => setParams(previous => {
          const next = new URLSearchParams(previous);
          for (const key of ["category", "q", "access", "sort"]) next.delete(key);
          return next;
        }, {replace: true})}>{t("Reset filters", "إعادة ضبط المرشحات")}</button>
      )}
    </div>
    <div className="tiles directory-grid">{filtered.map(p => <ProjectCard key={p.slug} project={p}/>)}</div>
    {!filtered.length && <p>{t("No matching projects.", "لا توجد مشاريع مطابقة.")}</p>}
  </>;
}

export function ArticleDirectory() {
  const {lang, t} = useLocale();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const cats = [...new Set(articles.map(x => x.category))];
  const filtered = articles.filter(a => (cat === "all" || a.category === cat) && [articleIn(a, lang).title, articleIn(a, lang).excerpt, a.title].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <Intro
      eyebrow={t("Field notes", "ملاحظات هندسية")}
      title={t("Technical articles", "المقالات التقنية")}
      description={t("Engineering notes on AI, infrastructure, data and application development.", "ملاحظات عن الذكاء الاصطناعي والبنية التحتية والبيانات وتطوير التطبيقات.")}
    />
    <div className="filterbar">
      <div>
        <label htmlFor="article-search">{t("Search articles", "البحث في المقالات")}</label>
        <input id="article-search" type="search" value={query} onChange={e => setQuery(e.target.value)}/>
      </div>
      <div className="filters">
        {["all", ...cats].map(c => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{c === "all" ? t("All articles", "جميع المقالات") : articleCategory(c, lang)}</button>)}
      </div>
    </div>
    <h2 className="sr-heading">{t("Results", "النتائج")}</h2>
    <p role="status" className="muted">{filtered.length} {t("articles", "مقال")}</p>
    <div className="tiles">{filtered.map(p => <ArticleCard key={p.slug} article={p}/>)}</div>
    {!filtered.length && <p>{t("No matching articles.", "لا توجد مقالات مطابقة.")}</p>}
  </>;
}

export function ProjectPage({project}: {project: Project}) {
  const {lang, t} = useLocale();
  const p = projectIn(project, lang);
  const media = projectMedia(p.slug);
  const review = projectSourceReview(p.slug);
  return <>
    <LocalLink to="/work/" className="back">{t("All projects", "جميع المشاريع")}</LocalLink>
    <div className="case-summary">
      <div>
        <Intro eyebrow={categoryLabel(p.category, lang)} title={p.title} description={p.description}/>
        <div className="actions">
          {p.github && <a href={p.github} target="_blank" rel="noreferrer">{t("Public source reference", "مرجع المصدر العام")}</a>}
          <a href={"mailto:mohammedrilan.ksa@gmail.com?subject=" + encodeURIComponent("Portfolio enquiry: " + project.title)}>{t("Ask about this work", "استفسر عن هذا العمل")}</a>
        </div>
        <ProjectAccessPanel slug={p.slug}/>
      </div>
      <figure>
        <img className="cover" src={asset(p.gallery?.[0] || p.image)} alt="" width={640} height={400}/>
        <figcaption>{p.gallery?.length
          ? t("Recorded public browser capture. See evidence and scope below.", "لقطة متصفح عامة مسجلة. راجع الأدلة والنطاق أدناه.")
          : t("Illustrative project cover, not a product screenshot.", "غلاف توضيحي للمشروع وليس لقطة من المنتج.")}</figcaption>
      </figure>
    </div>

    {p.problem && (
      <div className="case-problem">
        <div data-reveal>
          <h2>{t("The problem", "المشكلة")}</h2>
          <p>{p.problem}</p>
        </div>
        <div data-reveal>
          <h2>{t("Responsibilities", "المسؤوليات")}</h2>
          <p>{p.role}.</p>
          <ul>
            {p.features.map(x => <li key={x}>{x}</li>)}
          </ul>
        </div>
      </div>
    )}
    {!p.problem && (
      <Section title={t("Contribution", "الدور والمساهمة")}>
        <p>{p.role}.</p>
        <h3>{t("Engineering focus", "الوظائف ومجالات العمل")}</h3>
        <ul>{p.features.map(x => <li key={x}>{x}</li>)}</ul>
      </Section>
    )}

    <div className="case-detail-grid">
      <Section title={t("Conceptual architecture", "البنية المفاهيمية")}>
        <p className="muted">{t("Expand a stage to see its adjacent stages. This is a conceptual flow, not verified live topology.", "وسّع مرحلة لعرض المراحل المجاورة. هذا تدفق مفاهيمي وليس بنية حية متحققاً منها.")}</p>
        <ol className="flow">
          {p.architecture.map((x, i) => (
            <li key={x}>
              <details>
                <summary>{x}</summary>
                <p>
                  {i ? t("Receives from: ", "تستقبل من: ") + p.architecture[i - 1] : t("Entry point.", "بداية التدفق.")}{" "}
                  {i + 1 < p.architecture.length ? t("Next stage: ", "المرحلة التالية: ") + p.architecture[i + 1] : t("Final stage.", "المرحلة الأخيرة.")}
                </p>
              </details>
            </li>
          ))}
        </ol>
      </Section>
      <Section title={t("Technology stack", "التقنيات")}>
        <Tags items={p.technologies}/>
        {p.outcome && (
          <div className="case-outcome" style={{marginTop: 22, boxShadow: "none"}}>
            <h2>{t("Outcomes & verification", "النتائج والتحقق")}</h2>
            <p>{p.outcome}</p>
          </div>
        )}
      </Section>
    </div>

    <Section title={t("Engineering decisions", "القرارات الهندسية")}>
      <div className="engineering-notes">
        {p.engineeringNotes.map((n, i) => (
          <div key={i}>
            <h3>{n.title}</h3>
            <p>{n.text}</p>
          </div>
        ))}
      </div>
    </Section>

    <Section title={t("Evidence and scope", "الأدلة وحدود التحقق")}>
      <div className="project-evidence">
        <p>{p.evidenceStatus}</p>
        {review?.status === "root-reviewed" && review.checkedOn && (
          <p>{t("Repository root reviewed on ", "تمت مراجعة جذر المستودع في ") + new Intl.DateTimeFormat(lang === "ar" ? "ar" : "en-GB", {day: "numeric", month: "long", year: "numeric"}).format(new Date(review.checkedOn)) + t("; not an exhaustive source, security or runtime audit.", "؛ وليست مراجعة شاملة للمصدر أو الأمان أو التشغيل.")}</p>
        )}
        {!p.outcome && <p className="muted">{t("Outcome claims are limited to the verified public evidence above.", "الادعاءات محدودة بأدلة التحقق العامة أعلاه.")}</p>}
      </div>
    </Section>

    {p.gallery && (
      <Section title={t("Project evidence", "أدلة المشروع")}>
        <p>{p.galleryCaption}</p>
        {media && (
          <p className="media-source">
            <a href={media.url} target="_blank" rel="noreferrer">{t("Primary capture source", "المصدر الرئيسي للقطة")}: <span dir="ltr">{new URL(media.url).hostname}</span></a>
            {" · "}<time dateTime={media.capturedOn} dir="ltr">{media.capturedOn}</time>
          </p>
        )}
        <div className="media-grid">
          {p.gallery.map(x => <img key={x} src={asset(x)} alt={t("Actual browser capture of ", "لقطة متصفح فعلية لـ ") + p.title} loading="lazy"/>)}
        </div>
        {p.demoVideo && <>
          <video className="case-video" controls preload="none" playsInline poster={asset(p.gallery[0])} src={asset(p.demoVideo)} aria-label={t("Recorded demonstration of ", "عرض مسجل لـ ") + p.title}/>
          <p>{p.demoVideoCaption}</p>
        </>}
      </Section>
    )}

    <Section title={t("Related work", "أعمال ذات صلة")}>
      <div className="tiles">
        {projects.filter(x => x.slug !== p.slug && x.category === p.category).slice(0, 3).map(x => <ProjectCard key={x.slug} project={x}/>)}
      </div>
    </Section>
  </>;
}

function Markdown({text}: {text: string}) {
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (bullets.length) {
      blocks.push(<ul key={"list" + blocks.length}>{bullets.map((x, i) => <li key={i}>{x}</li>)}</ul>);
      bullets = [];
    }
  };
  for (const line of text.split("\n")) {
    if (line.startsWith("- ")) { bullets.push(line.slice(2)); continue; }
    flush();
    if (!line.trim() || line.startsWith("# ")) continue;
    const key = blocks.length;
    blocks.push(line.startsWith("## ") ? <h2 key={key}>{line.slice(3)}</h2> : line.startsWith("### ") ? <h3 key={key}>{line.slice(4)}</h3> : <p key={key}>{line}</p>);
  }
  flush();
  return <>{blocks}</>;
}

export function ArticlePage({article}: {article: Article}) {
  const {lang, t} = useLocale();
  const p = articleIn(article, lang);
  return (
    <div className="article-page">
      <LocalLink to="/notes/" className="back">{t("All articles", "جميع المقالات")}</LocalLink>
      <Intro eyebrow={articleCategory(p.category, lang)} title={p.title} description={p.excerpt}/>
      <p className="article-meta"><time dateTime={p.date}>{p.date}</time> · Mohammed Rilan J</p>
      <figure className="cover">
        <img className="cover" src={asset(p.image)} alt="" width={640} height={400}/>
      </figure>
      <article className="reading"><Markdown text={p.content}/></article>
      <div style={{marginTop: 30}}><LocalLink to="/notes/" className="text-link">{t("Back to technical articles", "العودة إلى المقالات التقنية")} ↗</LocalLink></div>
    </div>
  );
}
