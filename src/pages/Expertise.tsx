import {projects, roles} from "../content/data";
import {profile} from "../content/locale";
import {LocalLink, useLocale} from "../components/Locale";
import {Intro, Section, Tags} from "../components/Common";

export function Expertise() {
  const {lang, t} = useLocale();
  const p = profile(lang);
  return <>
    <Intro
      eyebrow={t("Expertise · Four engineering tracks", "الخبرات · أربعة مسارات هندسية")}
      title={t("What I build, and how deep it goes.", "ما أبنيه وعمق العمل فيه.")}
      description={t(
        "Applied AI and agents, full-stack SaaS, cloud and delivery, and mobile with backend integration — each track backed by documented case studies, with role-specific CVs for recruiters.",
        "الذكاء الاصطناعي التطبيقي والوكلاء، وSaaS المتكاملة، والسحابة والتسليم، والجوال مع تكامل الخدمات الخلفية — كل مسار مدعوم بدراسات حالة موثقة مع سير ذاتية حسب الدور."
      )}
    />
    <Section title={t("Engineering tracks", "المسارات الهندسية")}>
      <ol className="tracks">
        {roles.map((r, i) => (
          <li className="track" key={r.id} data-reveal>
            <div className="track-head">
              <h3>{lang === "ar" ? r.ar : r.title}</h3>
              <span className="track-num" aria-hidden="true">{String(i + 1).padStart(2, "0")} / {String(roles.length).padStart(2, "0")}</span>
            </div>
            <p>{lang === "ar" ? r.summaryAr : r.summary}</p>
            <Tags items={r.skills.flatMap(s => s.split(/,\s*/)).slice(0, 10)}/>
            <div className="actions">
              <LocalLink className="text-link" to={"/cv/" + r.id}>{t("Role-specific CV", "سيرة حسب الدور")} ↗</LocalLink>
              {r.slugs.slice(0, 3).map(slug => {
                const project = projects.find(x => x.slug === slug);
                if (!project) return null;
                return <LocalLink key={slug} className="text-link" to={"/work/" + slug}>{project.title.split(" — ")[0]}</LocalLink>;
              })}
            </div>
          </li>
        ))}
      </ol>
    </Section>
    <Section title={t("Technical skills", "المهارات التقنية")}>
      <div className="skills-matrix">
        {p.skills.map(group => (
          <div className="skill-group" key={group.name}>
            <h3>{group.name}</h3>
            <Tags items={group.items}/>
          </div>
        ))}
      </div>
      <p className="capability-note" style={{marginTop: 18}}>
        {t(
          "Skill listings describe documented project usage, not certification claims. Case-study pages record the evidence boundary for each technology.",
          "قوائم المهارات تصف استخداماً موثقاً في المشاريع وليس ادعاءات شهادات. صفحات دراسة الحالة توثّق حدود الأدلة لكل تقنية."
        )}
      </p>
    </Section>
    <Section title={t("Hiring for one of these tracks?", "توظّف لأحد هذه المسارات؟")}>
      <div className="contact-cta">
        <div>
          <p className="eyebrow">{t("Role-specific materials ready", "مواد جاهزة حسب الدور")}</p>
          <h3>{t("Download the CV that matches the role.", "نزّل السيرة الذاتية المناسبة للدور.")}</h3>
          <p>{t(
            "Every track has an ATS-friendly CV in PDF and plain text, plus a recruiter overview with verified live products.",
            "لكل مسار سيرة ذاتية بصيغة ATS في PDF ونص عادي، مع نظرة عامة للتوظيف تتضمن منتجات تعمل الآن."
          )}</p>
        </div>
        <div className="actions">
          <LocalLink className="primary" to="/hire">{t("Recruiter overview", "نظرة عامة للتوظيف")}</LocalLink>
          <LocalLink to="/resume-ats">{t("General ATS CV", "السيرة العامة ATS")}</LocalLink>
          <LocalLink to="/work/">{t("All case studies", "جميع دراسات الحالة")}</LocalLink>
        </div>
      </div>
    </Section>
  </>;
}
