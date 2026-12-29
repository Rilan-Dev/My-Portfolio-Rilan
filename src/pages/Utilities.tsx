import {useEffect, useMemo, useState, type FormEvent} from "react";
import {data, projects, articles, type Project, type Article} from "../content/data";
import arOverviews from "../../data/arabic-overviews.json";
import {consent, privacySignal, setConsent} from "../analytics";
import {LocalLink, useLocale} from "../components/Locale";
import {Intro, ContactLinks, Section} from "../components/Common";
import {metadata, type Route} from "../routes";

export function Contact() {
  const {t} = useLocale();
  const [status, setStatus] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("company_website")) return;
    const name = String(f.get("fullname") || "").trim();
    const email = String(f.get("email") || "").trim();
    const message = String(f.get("message") || "").trim();
    if (!name || !email || !message || message.length > 2000) {
      setStatus(t("Complete all fields.", "أكمل جميع الحقول."));
      return;
    }
    window.location.href = "mailto:mohammedrilan.ksa@gmail.com?subject=" + encodeURIComponent("Portfolio enquiry from " + name) + "&body=" + encodeURIComponent(message + "\n\nFrom: " + name + "\nEmail: " + email);
    setStatus(t("Your email app should open a draft. Send it there to deliver your message.", "يفتح تطبيق البريد مسودة؛ أرسلها من هناك لتسليم الرسالة."));
  }
  return <>
    <Intro
      eyebrow={t("Get in touch", "تواصل معي")}
      title={t("Let's build something.", "لنبنِ شيئاً معاً.")}
      description={t("Available for engineering opportunities and technical discussions in Dubai.", "متاح للفرص الهندسية والنقاشات التقنية في دبي.")}
    />
    <ContactLinks/>
    <Section title={t("Contact form", "نموذج التواصل")}>
      <form className="contact-form" onSubmit={submit}>
        <label htmlFor="fullname">{t("Full name", "الاسم الكامل")}</label>
        <input id="fullname" name="fullname" autoComplete="name" required maxLength={100}/>
        <label htmlFor="email">{t("Email", "البريد الإلكتروني")}</label>
        <input id="email" name="email" type="email" autoComplete="email" required maxLength={254}/>
        <label htmlFor="message">{t("Message", "الرسالة")}</label>
        <textarea id="message" name="message" required maxLength={2000} rows={7}/>
        <div className="honeypot" aria-hidden="true">
          <label htmlFor="company_website">Website</label>
          <input id="company_website" name="company_website" tabIndex={-1} autoComplete="off"/>
        </div>
        <button className="primary" type="submit">{t("Open email draft", "افتح مسودة البريد")}</button>
        <p className="muted">{t("Nothing is sent automatically. This opens your local email app.", "لا يتم الإرسال تلقائياً؛ يفتح تطبيق البريد المحلي.")}</p>
        <p role="status">{status}</p>
      </form>
    </Section>
  </>;
}

export function Privacy() {
  const {t} = useLocale();
  const [status, setStatus] = useState("");
  const [timing, setTiming] = useState<{dom: number; response: number} | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    setBlocked(privacySignal());
    setEnabled(consent());
    const n = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (n) setTiming({dom: Math.round(n.domContentLoadedEventEnd), response: Math.round(n.responseEnd)});
  }, []);
  async function clear() {
    try {
      localStorage.setItem("portfolio-offline-disabled", "yes");
      if ("serviceWorker" in navigator) for (const r of await navigator.serviceWorker.getRegistrations())
        if (r.scope === location.origin + "/" && [r.active, r.waiting, r.installing].some(x => x?.scriptURL === location.origin + "/sw.js")) await r.unregister();
      if ("caches" in window) for (const k of await caches.keys()) if (k.startsWith("rilan-public-")) await caches.delete(k);
      setStatus(t("Offline storage cleared.", "تم مسح التخزين دون اتصال."));
    } catch { setStatus(t("Use browser site-data settings to clear storage.", "استخدم إعدادات بيانات الموقع في المتصفح.")); }
  }
  return <>
    <Intro eyebrow={t("Privacy", "الخصوصية")} title={t("Privacy and offline storage", "الخصوصية والتخزين دون اتصال")}/>
    <div className="privacy-sections">
      <p>{t(
        "Optional performance analytics are off by default. If enabled, subsequent public document loads may send rounded response and paint timings and a broad page category. No URLs, cookies or persistent identifiers are sent. Hosting providers may retain operational logs. Browser privacy signals override consent.",
        "إحصاءات الأداء الاختيارية معطلة افتراضياً. عند التفعيل قد ترسل التحميلات العامة التالية قياسات زمنية تقريبية وفئة عامة للصفحة دون عناوين أو ملفات تعريف ارتباط أو معرّفات دائمة. قد يحتفظ مزودو الاستضافة بسجلات تشغيلية. تتجاوز إشارات الخصوصية الموافقة."
      )}</p>
      <p>{t(
        "The contact form opens an email draft on your device. WhatsApp and LinkedIn open external services. No submitted messages are stored by this site.",
        "يفتح نموذج التواصل مسودة بريد على جهازك. يفتح واتساب وLinkedIn خدمات خارجية. لا يخزن الموقع الرسائل."
      )}</p>
      <p>{t(
        "Offline storage contains public pages and app assets only, not draft edits, contact messages, videos or downloads.",
        "يحتوي التخزين دون اتصال على الصفحات العامة وأصول التطبيق فقط، وليس المسودات أو الرسائل أو الفيديوهات أو التنزيلات."
      )}</p>
      <p>{t(
        "Theme preference (light or dark) is stored locally on this device and is never transmitted.",
        "يُخزن تفضيل المظهر (فاتح أو داكن) محلياً على هذا الجهاز ولا يُرسل أبداً."
      )}</p>
    </div>
    <div className="actions">
      <button id="clear-offline" onClick={clear}>{t("Clear offline portfolio storage", "امسح التخزين دون اتصال")}</button>
      <button onClick={async () => {
        try {
          localStorage.removeItem("portfolio-offline-disabled");
          await navigator.serviceWorker.register("/sw.js");
          setStatus(t("Offline storage requested.", "تم طلب التخزين دون اتصال."));
        } catch { setStatus(t("Offline storage unavailable.", "التخزين غير متاح.")); }
      }}>{t("Enable offline storage", "فعّل التخزين دون اتصال")}</button>
    </div>
    <p role="status">{status}</p>
    <Section title={t("Optional performance analytics", "إحصاءات الأداء الاختيارية")}>
      <p id="analytics-state">{blocked
        ? t("Browser privacy signal: analytics disabled.", "إشارة خصوصية المتصفح: الإحصاءات معطلة.")
        : enabled ? t("Opted in on this browser.", "تمت الموافقة في هذا المتصفح.")
        : t("Not opted in.", "لم تتم الموافقة.")}</p>
      <div className="actions">
        <button id="enable-analytics" disabled={blocked || enabled} onClick={() => {
          const ok = setConsent(true);
          setEnabled(consent());
          setStatus(ok ? t("Consent saved for subsequent page loads.", "تم حفظ الموافقة للتحميلات التالية.") : t("Consent unavailable.", "الموافقة غير متاحة."));
        }}>{t("Enable analytics", "تفعيل الإحصاءات")}</button>
        <button id="disable-analytics" onClick={() => {
          const ok = setConsent(false);
          setEnabled(consent());
          setStatus(ok ? t("Analytics disabled.", "الإحصاءات معطلة.") : t("Clear consent in browser site-data settings.", "امسح الموافقة من إعدادات بيانات الموقع."));
        }}>{t("Disable analytics", "تعطيل الإحصاءات")}</button>
      </div>
    </Section>
    <Section title={t("Local performance information", "معلومات الأداء المحلية")}>
      <p>{timing
        ? t("DOM ready: ", "جاهزية DOM: ") + timing.dom + " ms · " + t("Response: ", "الاستجابة: ") + timing.response + " ms"
        : t("Measurements available after loading.", "تظهر القياسات بعد التحميل.")}</p>
    </Section>
  </>;
}

type Collection = "projects" | "posts";
type DraftItem = Record<string, unknown>;

/** Structured + JSON content workspace. Publishing boundary stays Git review: nothing here writes remotely. */
export function Admin() {
  const {t} = useLocale();
  const [draft, setDraft] = useState(() => structuredClone(data));
  const [collection, setCollection] = useState<Collection>("projects");
  const [idx, setIdx] = useState(0);
  const [editor, setEditor] = useState(() => JSON.stringify(data.portfolio.projects[0], null, 2));
  const [status, setStatus] = useState("");
  const [mode, setMode] = useState<"json" | "structured">("json");
  const [mediaFilter, setMediaFilter] = useState("");

  const entries: DraftItem[] = collection === "projects" ? draft.portfolio.projects : draft.blog.posts;
  const current = entries[Math.min(idx, entries.length - 1)];
  const parsed: DraftItem | null = useMemo(() => {
    try { const v = JSON.parse(editor); return v && !Array.isArray(v) ? v : null; } catch { return null; }
  }, [editor]);
  const isProject = collection === "projects";
  const arProjects = (arOverviews as {projects: Record<string, {title: string; summary: string}>, articles: Record<string, {title: string; summary: string}>});

  function selectCollection(c: Collection) {
    setCollection(c);
    setIdx(0);
    setEditor(JSON.stringify((c === "projects" ? draft.portfolio.projects : draft.blog.posts)[0], null, 2));
  }
  function selectEntry(i: number) {
    setIdx(i);
    setEditor(JSON.stringify(entries[i], null, 2));
  }
  function apply() {
    try {
      const item = JSON.parse(editor);
      if (!item || Array.isArray(item) || item.slug !== entries[idx].slug || typeof item.title !== "string" || !item.title.trim()) throw Error("slug/title");
      const next = structuredClone(draft);
      const rows = collection === "projects" ? next.portfolio.projects : next.blog.posts;
      rows[idx] = item;
      setDraft(next);
      setStatus(t("Applied locally. Nothing published.", "حُفظ محلياً. لم يُنشر شيء."));
      return {next, item};
    } catch {
      setStatus(t("Draft rejected: retain the slug and a nonempty title.", "رُفضت المسودة: احتفظ بالمعرف والعنوان."));
      return null;
    }
  }
  function download(entry: boolean) {
    const result = apply();
    if (!result) return;
    const keys = collection === "projects"
      ? ["slug", "title", "description", "role", "problem", "outcome", "technologies", "features", "architecture", "engineeringNotes", "evidenceStatus"]
      : ["slug", "title", "excerpt", "content", "category", "date"];
    const payload = entry
      ? Object.fromEntries(keys.filter(k => Object.hasOwn(result.item, k)).map(k => [k, result.item[k]]))
      : result.next;
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], {type: "application/json"}));
    const a = document.createElement("a");
    a.href = url;
    a.download = entry ? result.item.slug + "-server-draft.json" : "portfolio-draft.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus(t("Exported draft for Git review.", "تم تصدير المسودة للمراجعة في Git."));
  }
  /** Structured field edit: update the parsed item and reserialize into the JSON editor. */
  function field<K extends string>(key: K, value: unknown) {
    if (!parsed) return;
    const next = {...parsed, [key]: value};
    setEditor(JSON.stringify(next, null, 2));
  }
  function listField(key: string, index: number, value: string) {
    if (!parsed) return;
    const list = [...(parsed[key] as string[])];
    list[index] = value;
    field(key, list);
  }
  function addListItem(key: string) {
    if (!parsed) return;
    field(key, [...(parsed[key] as string[]), ""]);
  }
  function removeListItem(key: string, index: number) {
    if (!parsed) return;
    const list = (parsed[key] as string[]).filter((_, i) => i !== index);
    field(key, list);
  }

  const seoRoute = useMemo(() => {
    if (!parsed) return null;
    const base = {lang: "en", slug: String(parsed.slug || ""), id: "general", canonical: (isProject ? "/work/" : "/notes/") + parsed.slug, private: false};
    return (isProject
      ? {...base, kind: "project", path: "/work/" + parsed.slug, project: parsed as unknown as Project, article: undefined, role: undefined}
      : {...base, kind: "article", path: "/notes/" + parsed.slug, project: undefined, article: parsed as unknown as Article, role: undefined}) as unknown as Route;
  }, [parsed, isProject]);
  const seo = seoRoute ? metadata(seoRoute) : null;

  const mediaUsage = useMemo(() => {
    const usage = new Map<string, string[]>();
    for (const p of projects) {
      for (const asset of [p.image, ...(p.gallery || []), ...(p.demoVideo ? [p.demoVideo] : [])]) {
        usage.set(asset, [...(usage.get(asset) || []), p.slug]);
      }
    }
    return [...usage.entries()]
      .map(([asset, slugs]) => ({asset, slugs, kind: asset.endsWith(".webm") ? "video" : "image", evidence: asset.includes("/evidence/") || asset.includes("/media/")}))
      .filter(m => !mediaFilter || m.asset.toLowerCase().includes(mediaFilter.toLowerCase()) || m.slugs.some(s => s.includes(mediaFilter.toLowerCase())));
  }, [mediaFilter]);

  const translation = isProject ? arProjects.projects[String(current?.slug || "")] : arProjects.articles[String(current?.slug || "")];

  return <>
    <Intro
      eyebrow={t("Local editing only", "تحرير محلي فقط")}
      title={t("Portfolio draft workspace", "مساحة مسودات الموقع")}
      description={t("Structured editing, media, translation and SEO review for public content. No database writes or publication. Never enter secrets or private client data.", "تحرير منظم وإدارة وسائط وترجمة ومراجعة SEO للمحتوى العام. لا كتابة إلى قاعدة البيانات أو نشر. لا تدخل أسراراً أو بيانات عملاء خاصة.")}
    />
    <div className="cms-selectors">
      <div>
        <label htmlFor="collection">{t("Content type", "نوع المحتوى")}</label>
        <select id="collection" value={collection} onChange={e => selectCollection(e.target.value as Collection)}>
          <option value="projects">{t("Project", "مشروع")}</option>
          <option value="posts">{t("Article", "مقال")}</option>
        </select>
      </div>
      <div>
        <label htmlFor="entry">{t("Entry", "العنصر")}</label>
        <select id="entry" value={idx} onChange={e => selectEntry(Number(e.target.value))}>
          {entries.map((x, i) => <option key={String(x.slug)} value={i}>{String(x.title)}</option>)}
        </select>
      </div>
    </div>
    <div className="cms-shell">
      <div className="cms-main">
        <div className="cms-panel">
          <div className="cms-mode" role="group" aria-label={t("Editor mode", "وضع التحرير")}>
            <button type="button" aria-pressed={mode === "structured"} onClick={() => setMode("structured")}>{t("Structured fields", "حقول منظمة")}</button>
            <button type="button" aria-pressed={mode === "json"} onClick={() => setMode("json")}>{t("Entry JSON", "JSON للعنصر")}</button>
          </div>
          {mode === "structured" && !parsed && (
            <p className="cms-status" role="alert">{t("The JSON below is not valid. Fix it in JSON mode to use structured editing.", "الصيغة أدناه غير صالحة. صححها في وضع JSON لاستخدام التحرير المنظم.")}</p>
          )}
          {mode === "structured" && parsed && (isProject ? (
            <div className="cms-fields">
              <div className="cms-field"><label htmlFor="f-title">{t("Title", "العنوان")}</label><input id="f-title" value={String(parsed.title || "")} onChange={e => field("title", e.target.value)}/></div>
              <div className="cms-field"><label htmlFor="f-slug">{t("Slug (fixed identifier)", "المعرف (ثابت)")}</label><input id="f-slug" value={String(parsed.slug || "")} readOnly aria-readonly="true"/></div>
              <div className="cms-field"><label htmlFor="f-category">{t("Category", "الفئة")}</label>
                <select id="f-category" value={String(parsed.category || "")} onChange={e => field("category", e.target.value)}>
                  {data.portfolio.categories.filter(c => c.value !== "all").map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div className="cms-field"><label htmlFor="f-role">{t("Role / responsibilities", "الدور والمسؤوليات")}</label><input id="f-role" value={String(parsed.role || "")} onChange={e => field("role", e.target.value)}/></div>
              <div className="cms-field"><label htmlFor="f-desc">{t("Description", "الوصف")}</label><textarea id="f-desc" rows={4} value={String(parsed.description || "")} onChange={e => field("description", e.target.value)}/></div>
              <div className="cms-field"><label htmlFor="f-problem">{t("Business problem (flagship cases)", "مشكلة العمل (دراسات الحالة الرئيسية)")}</label><textarea id="f-problem" rows={3} value={String(parsed.problem || "")} onChange={e => field("problem", e.target.value)}/><span className="cms-hint">{t("Optional. Keep it factual and tied to documented scope.", "اختياري. اجعله واقعياً ومرتبطاً بالنطاق الموثق.")}</span></div>
              <div className="cms-field"><label htmlFor="f-outcome">{t("Outcomes & verification", "النتائج والتحقق")}</label><textarea id="f-outcome" rows={3} value={String(parsed.outcome || "")} onChange={e => field("outcome", e.target.value)}/><span className="cms-hint">{t("Optional. Verified outcomes and explicit limitations only.", "اختياري. نتائج متحققة وحدود صريحة فقط.")}</span></div>
              <div className="cms-field"><label htmlFor="f-evidence">{t("Evidence status", "حالة الأدلة")}</label><textarea id="f-evidence" rows={3} value={String(parsed.evidenceStatus || "")} onChange={e => field("evidenceStatus", e.target.value)}/></div>
              <div className="cms-field"><label htmlFor="f-tech">{t("Technologies (one per field)", "التقنيات (واحدة لكل حقل)")}</label>
                <div className="cms-list-editor">
                  {(parsed.technologies as string[] || []).map((x, i) => (
                    <div className="cms-field" key={i}>
                      <input id={i === 0 ? "f-tech" : undefined} value={x} onChange={e => listField("technologies", i, e.target.value)} aria-label={t("Technology", "تقنية") + " " + (i + 1)}/>
                      <button type="button" onClick={() => removeListItem("technologies", i)} aria-label={t("Remove", "إزالة")}>✕</button>
                    </div>
                  ))}
                  <button type="button" className="cms-add" onClick={() => addListItem("technologies")}>+ {t("Add technology", "إضافة تقنية")}</button>
                </div>
              </div>
              <div className="cms-field"><label htmlFor="f-features">{t("Engineering focus (one per field)", "مجالات العمل (واحد لكل حقل)")}</label>
                <div className="cms-list-editor">
                  {(parsed.features as string[] || []).map((x, i) => (
                    <div className="cms-field" key={i}>
                      <input id={i === 0 ? "f-features" : undefined} value={x} onChange={e => listField("features", i, e.target.value)} aria-label={t("Feature", "مجال") + " " + (i + 1)}/>
                      <button type="button" onClick={() => removeListItem("features", i)} aria-label={t("Remove", "إزالة")}>✕</button>
                    </div>
                  ))}
                  <button type="button" className="cms-add" onClick={() => addListItem("features")}>+ {t("Add item", "إضافة عنصر")}</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="cms-fields">
              <div className="cms-field"><label htmlFor="f-title">{t("Title", "العنوان")}</label><input id="f-title" value={String(parsed.title || "")} onChange={e => field("title", e.target.value)}/></div>
              <div className="cms-field"><label htmlFor="f-slug">{t("Slug (fixed identifier)", "المعرف (ثابت)")}</label><input id="f-slug" value={String(parsed.slug || "")} readOnly aria-readonly="true"/></div>
              <div className="cms-field"><label htmlFor="f-cat">{t("Category", "الفئة")}</label><input id="f-cat" value={String(parsed.category || "")} onChange={e => field("category", e.target.value)}/></div>
              <div className="cms-field"><label htmlFor="f-date">{t("Date", "التاريخ")}</label><input id="f-date" value={String(parsed.date || "")} onChange={e => field("date", e.target.value)}/></div>
              <div className="cms-field"><label htmlFor="f-excerpt">{t("Excerpt", "الملخص")}</label><textarea id="f-excerpt" rows={3} value={String(parsed.excerpt || "")} onChange={e => field("excerpt", e.target.value)}/></div>
              <div className="cms-field"><label htmlFor="f-content">{t("Content (Markdown-like: ## heading, - bullet)", "المحتوى (شبيه Markdown: ## عنوان، - عنصر)")}</label><textarea id="f-content" rows={14} value={String(parsed.content || "")} onChange={e => field("content", e.target.value)}/></div>
            </div>
          ))}
          <div className="cms-field" style={{marginTop: 18}}>
            <label htmlFor="editor">{t("Entry JSON (public data only)", "JSON للبيانات العامة فقط")}</label>
            <textarea id="editor" dir="ltr" rows={mode === "json" ? 20 : 8} spellCheck={false} value={editor} onChange={e => setEditor(e.target.value)}/>
          </div>
          <div className="cms-actions-bar" style={{marginTop: 16}}>
            <button id="save" className="primary" type="button" onClick={apply}>{t("Apply local draft", "طبّق المسودة محلياً")}</button>
            <button id="export" type="button" onClick={() => download(false)}>{t("Export draft JSON", "صدّر المسودة")}</button>
            <button id="export-entry" type="button" onClick={() => download(true)}>{t("Export selected entry", "صدّر العنصر")}</button>
            <button type="button" className="danger" onClick={() => {
              if (confirm(t("Discard local edits?", "تجاهل التعديلات المحلية؟"))) {
                setDraft(structuredClone(data));
                setEditor(JSON.stringify((collection === "projects" ? data.portfolio.projects : data.blog.posts)[idx], null, 2));
                setStatus(t("Reset to published content.", "أُعيد الضبط للمحتوى المنشور."));
              }
            }}>{t("Reset", "إعادة ضبط")}</button>
          </div>
          <p className="cms-status" role="status" style={{marginTop: 12}}>{status}</p>
        </div>
        <div className="cms-panel">
          <h2>{t("Reviewed publication", "النشر المراجع")}</h2>
          <p>{t(
            "The isolated draft backend is available through the owner-authorized workflow. Git review is the only publishing boundary.",
            "يتوفر خادم المسودات المعزول عبر سير العمل المصرح به للمالك. مراجعة Git هي حد النشر الوحيد."
          )}</p>
          <p><a href="https://github.com/Rilan-Dev/My-Portfolio-Rilan/actions/workflows/portfolio-drafts.yml">{t("Owner draft workflow", "سير مسودات المالك")}</a></p>
          <p><a href="https://rilan-portfolio-backend.vercel.app/api/portfolio?op=health" target="_blank" rel="noreferrer">{t("Check backend readiness", "تحقق من جاهزية الخادم")}</a></p>
          <p><code>node scripts/import-draft.mjs /path/to/export.json --apply</code></p>
        </div>
      </div>
      <aside className="cms-aside">
        <div className="cms-panel">
          <h2>{t("SEO preview", "معاينة SEO")}</h2>
          {seo && (
            <div className="cms-seo-preview" aria-label={t("Search result preview", "معاينة نتيجة البحث")}>
              <div className="seo-url">mohammedrilan-ksa.workers.dev › work › {String(parsed?.slug || "")}</div>
              <div className="seo-title">{seo.title}</div>
              <div className="seo-desc">{seo.description}</div>
            </div>
          )}
          <p className="cms-hint" style={{marginTop: 10}}>
            {seo ? `${t("Title", "العنوان")} ${seo.title.length}/70 · ${t("Description", "الوصف")} ${seo.description.length}/158` : "—"}
          </p>
        </div>
        <div className="cms-panel">
          <h2>{t("Translation status", "حالة الترجمة")}</h2>
          <div className="cms-translation">
            <div className={"tr-row " + (translation ? "ok" : "missing")}>
              <span className="tr-label">EN — {t("published title", "العنوان المنشور")}</span>
              <span className="tr-en">{String(current?.title || "")}</span>
            </div>
            <div className={"tr-row " + (translation ? "ok" : "missing")}>
              <span className="tr-label">AR — {t("localized title", "العنوان المترجم")}</span>
              <span className="tr-ar">{translation?.title || t("Missing Arabic translation", "ترجمة عربية مفقودة")}</span>
            </div>
            {translation?.summary && (
              <div className="tr-row ok">
                <span className="tr-label">AR — {t("localized summary", "الملخص المترجم")}</span>
                <span className="tr-ar">{translation.summary}</span>
              </div>
            )}
          </div>
          <p className="cms-hint" style={{marginTop: 10}}>{t("Arabic content ships from data/arabic-*.json; parity is enforced by the content-integrity test.", "المحتوى العربي يأتي من data/arabic-*.json؛ والتكافؤ تفرضه اختبارات سلامة المحتوى.")}</p>
        </div>
        <div className="cms-panel">
          <h2>{t("Media library", "مكتبة الوسائط")}</h2>
          <input type="search" placeholder={t("Filter by asset or project slug", "رشّح حسب الأصل أو معرف المشروع")} value={mediaFilter} onChange={e => setMediaFilter(e.target.value)} aria-label={t("Filter media", "ترشيح الوسائط")} style={{marginBottom: 10, width: "100%", background: "var(--surface-soft)", border: "1px solid var(--line)", borderRadius: 9, padding: "8px 12px", fontSize: 13, color: "var(--ink)"}}/>
          <div className="cms-media" role="region" aria-label={t("Referenced media assets", "الأصول المستخدمة")} tabIndex={0}>
            {mediaUsage.slice(0, 40).map(m => (
              <div key={m.asset} style={{display: "grid", gap: 8}}>
                <div style={{display: "flex", gap: 9, alignItems: "center"}}>
                  {m.kind === "image" ? <img src={m.asset.replace(/^\./, "")} alt="" width={40} height={28} style={{objectFit: "cover", borderRadius: 6, border: "1px solid var(--line)"}}/> : <span aria-hidden="true" style={{width: 40, textAlign: "center"}}>🎬</span>}
                  <span className="cms-media-name" style={{flex: 1}}>{m.asset.replace("./assets/", "")}</span>
                  <span className="cms-media-state">{m.slugs.length} {t("use", "استخدام")}</span>
                </div>
                <div style={{display: "flex", gap: 6, flexWrap: "wrap"}}>
                  {m.slugs.map(s => <span key={s} className="static-tags"><span style={{fontSize: 9.5}}>{s}</span></span>)}
                </div>
              </div>
            ))}
          </div>
          <p className="cms-hint" style={{marginTop: 10}}>{mediaUsage.length} {t("referenced assets. Real captures are bound to provenance records; nothing here uploads or deletes files.", "أصلاً مستخدماً. اللقطات الحقيقية مرتبطة بسجلات المصدر؛ لا يرفع هذا الملفات ولا يحذفها.")}</p>
        </div>
        <div className="cms-panel">
          <h2>{t("Live preview", "معاينة حية")}</h2>
          {parsed && isProject && (
            <article className="tile project-card" style={{boxShadow: "none"}}>
              <div className="card-image"><img src={String(parsed.image || "").replace(/^\./, "") || "/assets/images/logo.svg"} alt="" width={640} height={400}/></div>
              <div className="tile-body">
                <h3>{String(parsed.title || "")}</h3>
                <p className="card-role">{String(parsed.role || "")}</p>
                <p>{String(parsed.description || "")}</p>
              </div>
            </article>
          )}
          {parsed && !isProject && (
            <article className="tile project-card article-card" style={{boxShadow: "none"}}>
              <div className="tile-body">
                <p className="eyebrow">{String(parsed.category || "")} · {String(parsed.date || "")}</p>
                <h3>{String(parsed.title || "")}</h3>
                <p>{String(parsed.excerpt || "")}</p>
              </div>
            </article>
          )}
          <p className="cms-hint" style={{marginTop: 10}}>{t("Unsaved JSON edits preview live; apply first to persist them in this session.", "تعديلات JSON تُعاين مباشرة؛ طبّقها أولاً لثباتها في هذه الجلسة.")}</p>
        </div>
      </aside>
    </div>
    <p className="muted" style={{marginTop: 20}}>{t("Entries available: ", "العناصر المتاحة: ")}{projects.length} {t("projects", "مشروع")} · {articles.length} {t("articles", "مقال")}</p>
  </>;
}

export function Notice({kind}: {kind: string}) {
  const {t} = useLocale();
  return <>
    <Intro
      eyebrow={t("Portfolio", "الموقع المهني")}
      title={kind === "login" ? t("Administration", "الإدارة") : kind === "offline" ? t("You're offline", "أنت دون اتصال") : t("Page not found", "الصفحة غير موجودة")}
      description={kind === "login"
        ? t("The legacy shared login has been retired. Use the local draft workspace and owner-authorized GitHub workflow.", "تم إيقاف تسجيل الدخول المشترك القديم. استخدم مساحة المسودات وسير GitHub المصرح به.")
        : t("Return to the portfolio or browse available pages.", "عد إلى الموقع أو تصفح الصفحات المتاحة.")}
    />
    <div className="actions notice-actions">
      <LocalLink to={kind === "login" ? "/admin" : "/"} className="primary">{kind === "login" ? t("Draft workspace", "مساحة المسودات") : t("Portfolio home", "الصفحة الرئيسية")}</LocalLink>
      <LocalLink to="/work/">{t("Projects", "المشاريع")}</LocalLink>
      <LocalLink to="/notes/">{t("Technical articles", "المقالات التقنية")}</LocalLink>
    </div>
  </>;
}
