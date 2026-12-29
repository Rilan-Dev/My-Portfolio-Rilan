import {asset, data} from "../content/data";
import {profile} from "../content/locale";
import {LocalLink, useLocale} from "../components/Locale";
import {Intro, Section, ContactLinks} from "../components/Common";

function Experience() {
  const {lang, t} = useLocale();
  const p = profile(lang);
  return (
    <Section title={t("Professional experience", "الخبرة المهنية")}>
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

export function About() {
  const {lang, t} = useLocale();
  const p = profile(lang);
  const facts: [string, string][] = [
    [t("Based in", "المقر"), p.location],
    [t("Role", "الدور"), p.title],
    [t("Working languages", "لغات العمل"), t("English · Arabic", "العربية · الإنجليزية")],
    [t("Availability", "التوفر"), t("Open to opportunities", "متاح للفرص")],
    [t("Email", "البريد"), "mohammedrilan.ksa@gmail.com"],
  ];
  return <>
    <Intro
      eyebrow={t("About · Professional profile", "نبذة · الملف المهني")}
      title={t("Engineering with clarity and care.", "هندسة واضحة ومدروسة.")}
      description={t(
        "Full-stack and AI engineer in Dubai. I build products end to end — from interface and API design to deployment, measurement and support.",
        "مهندس برمجيات متكاملة وذكاء اصطناعي في دبي. أبني المنتجات من طرف إلى طرف — من تصميم الواجهات وواجهات البرمجة إلى النشر والقياس والدعم."
      )}
    />
    <div className="about-hero">
      <div>
        <div className="about-grid" style={{gridTemplateColumns: "1fr", maxWidth: "none"}}>
          {p.about.map(x => <p key={x}>{x}</p>)}
        </div>
        <blockquote className="case-outcome" style={{marginTop: 26}}>
          <h2>{t("How I work", "كيف أعمل")}</h2>
          <p>{t(
            "Software is a product and an engineered system: accessible interfaces, clear API contracts, safe data boundaries, reliable deployment and honest measurement matter more than impressive numbers.",
            "البرمجيات منتج ونظام هندسي: الواجهات الميسّرة وعقود البرمجة الواضحة وحدود البيانات الآمنة والنشر الموثوق والقياس الصادق أهم من الأرقام المبهرة."
          )}</p>
        </blockquote>
      </div>
      <div>
        <figure className="about-portrait">
          <img src={asset(data.personalInfo.avatar)} alt={p.name} width={480} height={520}/>
          <figcaption>{p.name} · {p.location}</figcaption>
        </figure>
        <ul className="fact-list" style={{marginTop: 18}}>
          {facts.map(([k, v]) => <li key={k}><span className="fact-k">{k}</span><span>{v}</span></li>)}
        </ul>
      </div>
    </div>
    <Experience/>
    <Section title={t("Education", "التعليم")}>
      {p.education.map(x => (
        <article key={x.institution}>
          <h3>{x.institution}</h3>
          <p className="muted">{x.period}</p>
          <p>{x.description}</p>
        </article>
      ))}
    </Section>
    <Section title={t("Where to go next", "إلى أين بعد ذلك")}>
      <div className="contact-cta">
        <div>
          <p className="eyebrow">{t("Two ways to continue", "طريقتان للمتابعة")}</p>
          <h3>{t("See the engineering depth, or go straight to hiring.", "اطّلع على العمق الهندسي أو انتقل مباشرة إلى التوظيف.")}</h3>
          <p>{t(
            "The expertise page breaks down four engineering tracks with skills and selected case studies. The recruiter overview has role-specific CVs and verified live products.",
            "صفحة الخبرات تفصّل أربعة مسارات هندسية بالمهارات ودراسات مختارة. ونظرة التوظيف تعرض سيراً ذاتية حسب الدور ومنتجات تعمل الآن."
          )}</p>
        </div>
        <div className="actions">
          <LocalLink className="primary" to="/expertise">{t("Engineering expertise", "الخبرات الهندسية")}</LocalLink>
          <LocalLink to="/hire">{t("Recruiter overview", "نظرة عامة للتوظيف")}</LocalLink>
          <LocalLink to="/work/">{t("Project directory", "المشاريع")}</LocalLink>
        </div>
      </div>
    </Section>
  </>;
}
