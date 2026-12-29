import {asset, data, projects, articles, roles, FLAGSHIPS} from "../content/data";
import {profile} from "../content/locale";
import {LocalLink, useLocale} from "../components/Locale";
import {Intro, Tags, ProjectCard, ArticleCard, Section, ContactLinks, FlagshipRow} from "../components/Common";
import HeroCanvas from "../components/HeroCanvas";

export function Home() {
  const {lang, t} = useLocale();
  const p = profile(lang);
  const flagship = FLAGSHIPS.map(slug => projects.find(x => x.slug === slug)!).filter(Boolean);
  const featured = projects.slice(0, 6);
  const editorial = articles.slice(0, 3);
  return <>
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow hero-eyebrow"><span className="status-dot"/> {t("Open to opportunities · Dubai, UAE", "متاح للفرص الهندسية · دبي، الإمارات")}</p>
        <p className="hero-name">{p.name}</p>
        <h1>{t("Full-stack engineering.", "هندسة البرمجيات المتكاملة.")} <em>{t("Applied AI that works.", "ذكاء اصطناعي تطبيقي.")}</em></h1>
        <p className="lead">{t("I'm Mohammed Rilan J, a Dubai-based engineer building AI assistants, SaaS applications, backend APIs and reliable cloud infrastructure.", "أنا محمد ريلان، مهندس مقيم في دبي، أعمل على بناء مساعدي الذكاء الاصطناعي وتطبيقات SaaS وواجهات البرمجة والبنية التحتية السحابية.")}</p>
        <div className="actions hero-actions">
          <LocalLink className="primary" to="/work/">{t("Explore selected work", "استكشف الأعمال المختارة")}</LocalLink>
          <LocalLink className="secondary" to="/resume-ats">{t("Resume / CV", "السيرة الذاتية")}</LocalLink>
          <LocalLink className="tertiary" to="/contact">{t("Let's talk", "لنتحدث")}</LocalLink>
        </div>
        <div className="metrics">
          <div><strong>{projects.length}</strong><span>{t("documented projects", "مشروع موثق")}</span></div>
          <div><strong>{articles.length}</strong><span>{t("technical articles", "مقال تقني")}</span></div>
          <div><strong>{roles.length}</strong><span>{t("engineering tracks", "مسارات هندسية")}</span></div>
          <LocalLink to="/hire">{t("Recruiter overview", "نظرة عامة للتوظيف")} <span aria-hidden="true">↗</span></LocalLink>
        </div>
      </div>
      <HeroCanvas
        avatar={asset(data.personalInfo.avatar)}
        name={p.name}
        labels={[t("AI & AGENTS", "الذكاء الاصطناعي"), t("PRODUCT / UX", "المنتج والتجربة"), t("CLOUD / DATA", "السحابة والبيانات"), t("MOBILE", "تطبيقات الجوال")]}
      />
    </section>

    <Section title={t("Flagship case studies", "دراسات الحالة الرئيسية")}>
      <p className="muted" style={{maxWidth: "84ch", marginTop: "-8px"}}>
        {t(
          "Six products with documented scope, verified public evidence and explicit limitations — each written up as an engineering case study.",
          "ستة منتجات بنطاق موثق وأدلة عامة متحققة وحدود صريحة — كل منها موثق كدراسة حالة هندسية."
        )}
      </p>
      <ul className="flagship-list">
        {flagship.map((project, i) => <FlagshipRow key={project.slug} index={i} project={project}/>)}
      </ul>
      <div className="section-action">
        <LocalLink className="text-link" to="/work/">{t("Browse all documented work", "تصفح جميع الأعمال الموثقة")} ↗</LocalLink>
      </div>
    </Section>

    <Section title={t("Selected engineering work", "أعمال هندسية مختارة")}>
      <div className="tiles featured-grid">{featured.map(x => <ProjectCard key={x.slug} project={x}/>)}</div>
      <div className="section-action">
        <LocalLink className="text-link" to="/work/">{t("Explore all projects", "استكشف جميع المشاريع")} ↗</LocalLink>
      </div>
    </Section>

    <Section title={t("What I do", "مجالات العمل")}>
      <div className="tiles services-grid">
        {p.services.map(x => (
          <article className="tile service" key={x.title}>
            <img src={asset(x.icon)} alt="" width={42} height={42} loading="lazy"/>
            <div>
              <h3>{x.title}</h3>
              <p>{x.description}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>

    <Section title={t("Craft and engineering, together.", "الحرفية والهندسة معاً.")}>
      <div className="about-grid">
        {p.about.slice(0, 2).map(x => <p key={x}>{x}</p>)}
      </div>
      <div className="section-action">
        <LocalLink className="text-link" to="/about">{t("Read the full profile", "اقرأ الملف الكامل")} ↗</LocalLink>
      </div>
    </Section>

    <Section title={t("Technical writing", "الكتابة التقنية")}>
      <div className="tiles editorial-grid">{editorial.map(x => <ArticleCard key={x.slug} article={x}/>)}</div>
      <div className="section-action">
        <LocalLink className="text-link" to="/notes/">{t("Browse all technical articles", "تصفح جميع المقالات التقنية")} ↗</LocalLink>
      </div>
    </Section>

    <Section title={t("Let's work together", "لنعمل معاً")}>
      <div className="contact-cta">
        <div>
          <p className="eyebrow">{t("Have a product or engineering challenge?", "هل لديك تحدٍ في المنتج أو الهندسة؟")}</p>
          <h3>{t("Let's make the next thing useful.", "لنبنِ شيئاً مفيداً.")}</h3>
          <p>{t("Open to full-stack, applied AI and platform engineering opportunities in Dubai and across the UAE.", "متاح لفرص هندسة البرمجيات والذكاء الاصطناعي والمنصات في دبي والإمارات.")}</p>
        </div>
        <ContactLinks/>
      </div>
    </Section>
  </>;
}
