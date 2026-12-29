import {useEffect, useRef} from "react";
import {Link, useLocation, useNavigate} from "react-router-dom";
import {resolveRoute, href, type Route} from "./routes";
import {LocaleProvider, LocalLink, useLocale} from "./components/Locale";
import {ThemeToggle} from "./components/Theme";
import {syncHead} from "./head";
import {data} from "./content/data";
import {profile} from "./content/locale";
import {Home} from "./pages/Home";
import {About} from "./pages/About";
import {Expertise} from "./pages/Expertise";
import {Hire, Resume, CV} from "./pages/Profile";
import {ProjectDirectory, ArticleDirectory, ProjectPage, ArticlePage} from "./pages/Portfolio";
import {Admin, Contact, Privacy, Notice} from "./pages/Utilities";

function Page({r}: {r: Route}) {
  switch (r.kind) {
    case "home": return <Home/>;
    case "about": return <About/>;
    case "expertise": return <Expertise/>;
    case "hire": return <Hire/>;
    case "resume": return <Resume/>;
    case "cv": return <CV id={r.id}/>;
    case "work": return <ProjectDirectory/>;
    case "project": return <ProjectPage project={r.project!}/>;
    case "notes": return <ArticleDirectory/>;
    case "article": return <ArticlePage article={r.article!}/>;
    case "contact": return <Contact/>;
    case "privacy": return <Privacy/>;
    case "admin": return <Admin/>;
    default: return <Notice kind={r.kind}/>;
  }
}

function Frame({r}: {r: Route}) {
  const {lang, t} = useLocale();
  const loc = useLocation();
  const p = profile(lang);
  // Primary navigation: four content areas; recruiting and contact live in header actions and footer.
  const nav = [
    ["/work/", "Work", "work"],
    ["/about", "About", "about"],
    ["/expertise", "Expertise", "expertise"],
    ["/notes/", "Writing", "notes"],
  ] as const;
  const alternate = href(r.path === "/" ? "/" : r.path + (r.kind === "work" || r.kind === "notes" ? "/" : ""), lang === "en" ? "ar" : "en") + (r.kind === "work" ? loc.search : "");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add("entered");
        observer.unobserve(entry.target);
      }
    }, {threshold: 0.08});
    document.querySelectorAll("[data-reveal]").forEach(el => {
      el.classList.remove("entered");
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, [r.canonical]);

  return <>
    <a className="skip" href="#main">{t("Skip to content", "تجاوز إلى المحتوى")}</a>
    <header className="site-header">
      <div className="header-inner">
        <LocalLink to="/" className="brand">
          <span className="brand-mark" dir="ltr">R<span>.</span></span>
          <span className="brand-copy">
            <strong>Rilan J</strong>
            <small>{t("Full-stack & AI engineering", "هندسة البرمجيات والذكاء الاصطناعي")}</small>
          </span>
        </LocalLink>
        <nav className="primary-nav" aria-label={t("Main navigation", "التنقل الرئيسي")}>
          {nav.map(([path, label, key]) => (
            <LocalLink
              key={key}
              to={path}
              aria-current={r.kind === key || (key === "work" && r.kind === "project") || (key === "notes" && r.kind === "article") ? "page" : undefined}
            >
              {t(label, key === "work" ? "الأعمال" : key === "about" ? "نبذة" : key === "expertise" ? "الخبرات" : "المقالات")}
            </LocalLink>
          ))}
        </nav>
        <div className="header-actions">
          <span className="availability"><span className="status-dot"/>{t("Open to opportunities · Dubai", "متاح للفرص · دبي")}</span>
          <ThemeToggle/>
          <Link className="language" to={alternate} lang={lang === "en" ? "ar" : "en"} aria-label={lang === "en" ? "العربية — Switch to Arabic" : "English — Switch to English"}>{lang === "en" ? "العربية" : "English"}</Link>
          <LocalLink className="header-contact" to="/hire">{t("Hire me", "للتوظيف")} <span aria-hidden="true">↗</span></LocalLink>
        </div>
      </div>
    </header>
    <div className={"layout page-shell" + (r.kind === "cv" ? " cv-layout" : "")}>
      <main id="main" tabIndex={-1}><Page r={r}/></main>
    </div>
    <footer className="site-footer">
      <div className="footer-identity">
        <span className="footer-mark" dir="ltr">R.</span>
        <span>
          <strong>{p.name}</strong>
          <small>{t("Engineering with clarity and care.", "هندسة واضحة ومدروسة.")}</small>
        </span>
      </div>
      <div className="footer-links" aria-label={t("Site map", "خريطة الموقع")}>
        <LocalLink to="/work/">{t("Project directory", "المشاريع")}</LocalLink>
        <LocalLink to="/about">{t("About", "نبذة")}</LocalLink>
        <LocalLink to="/expertise">{t("Expertise", "الخبرات")}</LocalLink>
        <LocalLink to="/notes/">{t("Technical articles", "المقالات التقنية")}</LocalLink>
      </div>
      <div className="footer-social" aria-label={t("Professional links", "روابط مهنية")}>
        <LocalLink to="/hire">{t("Recruiter overview", "نظرة عامة للتوظيف")}</LocalLink>
        <LocalLink to="/resume-ats">{t("ATS CV", "سيرة ATS")}</LocalLink>
        <LocalLink to="/privacy">{t("Privacy", "الخصوصية")}</LocalLink>
        <LocalLink to="/admin">{t("Draft workspace", "مساحة المسودات")}</LocalLink>
      </div>
      <div className="footer-social">
        <a href={data.personalInfo.socialLinks[0].link} target="_blank" rel="noreferrer">LinkedIn ↗</a>
        <a href="https://github.com/Rilan-Dev" target="_blank" rel="noreferrer">GitHub ↗</a>
        <a href="mailto:mohammedrilan.ksa@gmail.com">Email ↗</a>
      </div>
      <span className="copyright">© 2026 Mohammed Rilan J · {t("Built and maintained by hand", "مبني ومُدار يدوياً")}</span>
    </footer>
  </>;
}

export default function App() {
  const loc = useLocation();
  const navigate = useNavigate();
  const r = resolveRoute(loc.pathname, loc.search);
  const initial = useRef(true);

  useEffect(() => {
    document.documentElement.lang = r.lang;
    document.documentElement.dir = r.lang === "ar" ? "rtl" : "ltr";
    syncHead(r);
    if (!initial.current) {
      window.scrollTo(0, 0);
      document.getElementById("main")?.focus({preventScroll: true});
    }
    initial.current = false;
  }, [r.canonical, r.lang, r.kind]);

  useEffect(() => {
    const aliases: Record<string, string> = {"#about": "/about", "#portfolio": "/work/", "#blog": "/notes/", "#resume": "/resume", "#contact": "/contact"};
    const next = aliases[loc.hash];
    if (r.kind === "home" && next && next !== "/") navigate(href(next, r.lang), {replace: true});
    else if (loc.pathname.includes("project-detail") || /\/blog(?:\.html)?$/.test(loc.pathname)) navigate(r.canonical, {replace: true});
  }, [loc.pathname, loc.search, loc.hash]);

  return <LocaleProvider lang={r.lang}><Frame r={r}/></LocaleProvider>;
}
