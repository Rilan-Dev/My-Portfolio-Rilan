import {type ReactNode} from "react";
import {data, asset, projectIn, articleIn, projectAccess, type Project, type Article} from "../content/data";
import {categoryLabel, articleCategory} from "../content/locale";
import {LocalLink, useLocale} from "./Locale";

/** Page-level heading block used by every route. */
export function Intro({eyebrow, title, description}: {eyebrow: string; title: string; description?: string}) {
  return (
    <header className="intro page-intro" data-reveal>
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {description && <p className="lead">{description}</p>}
    </header>
  );
}

/** Compact mono tag chips for technology labels. */
export function Tags({items}: {items: string[]}) {
  return <div className="static-tags" dir="ltr">{items.map(x => <span key={x}>{x}</span>)}</div>;
}

/** Primary contact actions reused on home, hire, contact and CV pages. */
export function ContactLinks({demotePrimary}: {demotePrimary?: boolean}) {
  const {t} = useLocale();
  return (
    <div className="actions contact-links">
      <a className={demotePrimary ? undefined : "primary"} href="mailto:mohammedrilan.ksa@gmail.com">{t("Email me", "راسلني بالبريد")}</a>
      <a href="https://wa.me/971588301156" target="_blank" rel="noreferrer">{t("WhatsApp me", "واتساب")}</a>
      <a href={data.personalInfo.socialLinks[0].link} target="_blank" rel="noreferrer">{t("LinkedIn profile", "حساب LinkedIn")}</a>
      <a href="https://www.linkedin.com/messaging/compose/?recipient=mohammed-rilan-j-095b5a21a" target="_blank" rel="noreferrer">{t("LinkedIn message", "رسالة LinkedIn")}</a>
    </div>
  );
}

/** Evidence-state pill shown on cards and case pages. */
export function AccessLabel({slug}: {slug: string}) {
  const {t} = useLocale();
  const a = projectAccess(slug);
  return (
    <span className="access-label" data-state={a.state}>
      <span aria-hidden="true" className="access-dot"/>
      {a.state === "public" ? t("Public page checked", "صفحة عامة متحققة")
        : a.state === "entry" ? t("Application entry", "مدخل التطبيق")
        : a.state === "store" ? t("Store listing", "صفحة المتجر")
        : a.state === "unavailable" ? t("Demo unavailable", "العرض غير متاح")
        : t("Case study", "دراسة حالة")}
    </span>
  );
}

/** Verified link list + dated note for a project's public endpoints. */
export function ProjectAccessPanel({slug}: {slug: string}) {
  const {lang, t} = useLocale();
  const a = projectAccess(slug);
  return (
    <div className="project-access-panel">
      <div className="project-access-heading">
        <AccessLabel slug={slug}/>
        {a.checkedOn && <time dateTime={a.checkedOn} dir="ltr">{a.checkedOn}</time>}
      </div>
      <p>{lang === "ar" ? a.noteAr : a.note}</p>
      {a.links.length > 0 && (
        <div className="endpoint-links">
          {a.links.map(x => (
            <a key={x.url} href={x.url} target="_blank" rel="noreferrer">
              <span>{lang === "ar" ? x.labelAr : x.label}</span>
              <small dir="ltr">{new URL(x.url).hostname}</small>
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      )}
      {a.state === "unavailable" && <small>{t("Recorded evidence, where available, is historical.", "الأدلة المسجلة، إن وجدت، تاريخية.")}</small>}
    </div>
  );
}

/** Directory / featured project card. The DOM contract is covered by the QA suite. */
export function ProjectCard({project}: {project: Project}) {
  const {lang, t} = useLocale();
  const p = projectIn(project, lang);
  const actual = Boolean(p.gallery?.length);
  const access = projectAccess(p.slug);
  const primary = access.links[0];
  return (
    <article className="tile project-card" data-reveal>
      <LocalLink
        to={"/work/" + p.slug}
        className="card-image"
        data-evidence={actual ? "actual" : "illustrative"}
        aria-label={p.title + " — " + (actual ? t("Browser capture", "لقطة متصفح") : t("Illustrative cover", "غلاف توضيحي"))}
      >
        <img src={asset(actual ? p.gallery![0] : p.image)} alt="" width={640} height={400} loading="lazy" decoding="async"/>
        <span className="media-label">{actual ? t("Browser capture", "لقطة متصفح") : t("Illustrative cover", "غلاف توضيحي")}</span>
      </LocalLink>
      <div className="tile-body">
        <div className="card-meta">
          <p className="eyebrow">{categoryLabel(p.category, lang)}</p>
          <AccessLabel slug={p.slug}/>
        </div>
        <h3><LocalLink to={"/work/" + p.slug}>{p.title}</LocalLink></h3>
        <p className="card-role">{p.role}</p>
        <p>{p.description}</p>
        <Tags items={p.technologies.slice(0, 4)}/>
        <div className="card-actions">
          <LocalLink className="read-more" to={"/work/" + p.slug}>{t("View case study", "عرض دراسة الحالة")} <span aria-hidden="true">↗</span></LocalLink>
          {primary && (
            <a className="card-visit" href={primary.url} target="_blank" rel="noreferrer" aria-label={(lang === "ar" ? primary.labelAr : primary.label) + " — " + p.title}>
              {lang === "ar" ? primary.labelAr : primary.label} ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/** Editorial card for technical articles. */
export function ArticleCard({article}: {article: Article}) {
  const {lang, t} = useLocale();
  const p = articleIn(article, lang);
  return (
    <article className="tile project-card article-card" data-reveal>
      <LocalLink to={"/notes/" + p.slug} className="card-image" aria-label={p.title}>
        <img src={asset(p.image)} alt="" width={640} height={400} loading="lazy" decoding="async"/>
      </LocalLink>
      <div className="tile-body">
        <p className="eyebrow">{articleCategory(p.category, lang)} · <time dateTime={p.date}>{p.date}</time></p>
        <h3><LocalLink to={"/notes/" + p.slug}>{p.title}</LocalLink></h3>
        <p>{p.excerpt}</p>
        <LocalLink className="read-more" to={"/notes/" + p.slug}>{t("Read article", "اقرأ المقال")} <span aria-hidden="true">↗</span></LocalLink>
      </div>
    </article>
  );
}

/** Standard content section with title rule. */
export function Section({title, children, id}: {title: string; children: ReactNode; id?: string}) {
  return <section className="content-section" id={id} data-reveal><h2>{title}</h2>{children}</section>;
}

/** Flagship case-study row (home page showcase). Distinct from .project-card on purpose. */
export function FlagshipRow({index, project}: {index: number; project: Project}) {
  const {lang, t} = useLocale();
  const p = projectIn(project, lang);
  const access = projectAccess(p.slug);
  const primary = access.links.find(l => l.label === "Primary website") || access.links[0];
  const name = p.title.split(" — ")[0];
  const tagline = p.title.split(" — ")[1] || "";
  return (
    <li className="flagship-item" data-reveal>
      <span className="flagship-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      <div className="flagship-body">
        <h3><LocalLink to={"/work/" + p.slug}>{name}</LocalLink></h3>
        <p>{tagline || p.description}</p>
      </div>
      <div className="flagship-aside">
        <span className="flagship-cat">{categoryLabel(p.category, lang)}</span>
        {primary && <a className="flagship-visit" href={primary.url} target="_blank" rel="noreferrer">{new URL(primary.url).hostname} ↗</a>}
        <LocalLink className="text-link" to={"/work/" + p.slug}>{t("Case study", "دراسة الحالة")} ↗</LocalLink>
      </div>
    </li>
  );
}
