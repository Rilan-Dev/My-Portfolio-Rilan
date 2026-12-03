from pathlib import Path
import json,re
root=Path("/tmp/portfolio-audit-20261204")
def edit(filename):
    return (root/filename).read_text()
def save(filename,s):
    (root/filename).write_text(s)
def rep(s,old,new):
    assert old in s, "MISSING "+old[:80]
    return s.replace(old,new,1)
s=edit("public/index.html")
s=s.replace("Mohammed Rilan | Full-Stack & AI Developer in Dubai","Mohammed Rilan J | Full-Stack & AI Engineer · Dubai")
s=s.replace("Mohammed Rilan | Full-Stack & AI Developer","Mohammed Rilan J | Full-Stack & AI Engineer")
s=s.replace("Mohammed Rilan's full-stack","Mohammed Rilan J's full-stack")
s=s.replace("assets/images/rilan-avator.png","assets/images/optimized/rilan-avator.webp")
s=s.replace("20261204-3","20261204-5")
start=s.index('    <script type="application/ld+json">')
end=s.index("    </script>",start)+len("    </script>")
structured={"@context":"https://schema.org","@type":"Person","name":"Mohammed Rilan J","url":"https://my-portfolio-rilan2025.web.app/","jobTitle":"Full-Stack & AI Engineer","email":"mailto:mohammedrilan.ksa@gmail.com","sameAs":["https://github.com/Rilan-Dev","https://www.linkedin.com/in/mohammed-rilan-j-095b5a21a"],"address":{"@type":"PostalAddress","addressLocality":"Dubai","addressCountry":"AE"}}
s=s[:start]+'    <script type="application/ld+json">\n      '+json.dumps(structured,ensure_ascii=False)+'\n    </script>'+s[end:]
s=rep(s,'      <div class="main-content" id="main-content" tabindex="-1">','      <div class="main-content" id="main-content" tabindex="-1">')
s=rep(s,'        <article class="about active" data-page="about">\n          <header>','''        <article class="about active" data-page="about">
          <section class="portfolio-hero" aria-labelledby="hero-title">
            <p class="hero-eyebrow">Dubai, UAE · Full-stack engineering · Applied AI</p>
            <h2 id="hero-title" class="hero-heading">Building thoughtful software, from interfaces to intelligent systems.</h2>
            <p class="hero-lead">Web and mobile products, secure APIs, SaaS platforms and practical AI agents. Explore real project contributions and the engineering behind them.</p>
            <div class="hero-actions">
              <a class="hero-cta hero-primary" href="#portfolio" data-section-link="portfolio">Explore projects <span aria-hidden="true">↗</span></a>
              <a class="hero-cta hero-secondary" href="#contact" data-section-link="contact">Get in touch</a>
            </div>
            <div class="hero-focus" aria-label="Engineering focus areas">
              <span>AI / RAG</span><span>Next.js / React</span><span>Django / APIs</span><span>Flutter / Android</span>
            </div>
          </section>
          <header>''')
s=rep(s,'          <section class="about-text" id="about-text">\n            <!-- About text will be populated dynamically -->','''          <section class="about-text" id="about-text">
            <p>Mohammed Rilan J is a Dubai-based full-stack and AI engineer working across web and mobile applications, backend services and applied AI.</p>''')
s=s.replace("What i'm doing","Areas of expertise")
s=s.replace('<section class="testimonials">','<section class="testimonials" hidden>')
s=s.replace('<section class="clients">','<section class="clients" hidden>')
s=s.replace("id=\"avatar-img\"\n              decoding","id=\"avatar-img\"\n              width=\"150\"\n              height=\"200\"\n              decoding")
s=rep(s,'            <form action="#" class="form" data-form>','''            <p class="form-helper">Prefer email? <a href="mailto:mohammedrilan.ksa@gmail.com">mohammedrilan.ksa@gmail.com</a></p>
            <form action="#" class="form" data-form>
              <div class="form-honeypot" aria-hidden="true">
                <label for="company_website">Leave this field empty</label>
                <input id="company_website" name="company_website" type="text" tabindex="-1" autocomplete="off" />
              </div>''')
s=rep(s,'                  placeholder="Full name"\n                  required','                  placeholder="Full name"\n                  aria-label="Full name"\n                  minlength="2" maxlength="100"\n                  autocomplete="name"\n                  required')
s=rep(s,'                  placeholder="Email address"\n                  required','                  placeholder="Email address"\n                  aria-label="Email address"\n                  maxlength="254"\n                  autocomplete="email"\n                  required')
s=rep(s,'                placeholder="Your Message"\n                required','                placeholder="Your Message"\n                aria-label="Your message"\n                minlength="10" maxlength="2000"\n                rows="6"\n                required')
s=rep(s,'              <button class="form-btn" type="submit" disabled data-form-btn>','              <button class="form-btn" type="submit" disabled data-form-btn>')
s=rep(s,'          <section class="service">','          <section class="service">')
# Stronger title/description, no fake company dates or broken domains.
save("public/index.html",s)

p="public/assets/css/style-enhancements.css"
css=edit(p)
css+="""

/* Portfolio 2026: flexible layout and visible user actions. */
.portfolio-hero { margin: 12px 0 42px; padding: clamp(22px, 4vw, 42px); background: linear-gradient(145deg,#242424,#1a1a1c); border:1px solid #414141; border-radius:24px; }
.hero-eyebrow {color:#f0c87e; font-size:12px; text-transform:uppercase; letter-spacing:.08em; margin-bottom:14px; }
.hero-heading { font-size:clamp(27px,3.8vw,43px); line-height:1.18; letter-spacing:-.035em; font-weight:600; max-width:760px; color:#fcfcfc; margin-bottom:19px; }
.hero-lead { color:#dadadf; font-size:clamp(14px,1.5vw,16px); line-height:1.85; max-width:720px; margin-bottom:24px; }
.hero-actions { display:flex; gap:12px; flex-wrap:wrap; margin-bottom:24px; }
.hero-cta { padding:12px 18px; border-radius:13px; min-height:46px; display:inline-flex; align-items:center; gap:8px; font-size:13px; font-weight:600; transition:transform .18s ease,background .18s ease; }
.hero-cta:hover {transform:translateY(-2px);}
.hero-primary { background:#f5d088; color:#1e1911; }
.hero-secondary { border:1px solid #746851; color:#fff; }
.hero-focus {display:flex;gap:8px;flex-wrap:wrap;}
.hero-focus span {font-size:11px;border:1px solid #454343;color:#dadada;background:#2c2b2b;padding:7px 11px;border-radius:999px;}
.skill-group {display:flex;flex-direction:column;align-items:flex-start;gap:12px;margin-bottom:20px;}
.skill-group h4 {color:#fff;}
.skill-chip-list {display:flex;flex-wrap:wrap;gap:8px;}
.skill-chip {display:inline-flex;align-items:center;background:#323031;border:1px solid #5c5140;border-radius:10px;color:#efd8a8;font-size:12px;padding:7px 10px;line-height:1.3;}
.project-item .project-title {line-height:1.43;margin-bottom:5px;}
.project-summary {font-size:12px;color:#b7b7ba;line-height:1.65;margin:10px 0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;}
.project-more {font-size:12px;font-weight:600;color:#efcf89;margin-top:9px;}
.project-list {align-items:start;}
.project-item a {height:100%;display:block;}
.form-honeypot {position:absolute!important; width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important;opacity:0!important;}
.form-helper {color:#c6c6ca;margin-bottom:18px;line-height:1.7;}
.form-helper a {color:#f5d088;text-decoration:underline;text-underline-offset:3px;display:inline;}
.contact-form .form-input {font-size:14px;}
.project-img img {content-visibility:auto;}
img {font-style:normal;}
article, .project-item {max-width:100%;}
[hidden] {display:none!important;}
@media (max-width:768px) {
 .portfolio-hero {margin-top:6px;padding:20px 18px;}
 .hero-heading {font-size:clamp(26px,6vw,35px);}
 .hero-actions {flex-direction:column;}
 .hero-cta {justify-content:center;width:100%;}
 .hero-focus span{font-size:10px;}
 .project-summary{-webkit-line-clamp:2;}
}
@media (max-width:440px) {
 .project-list {grid-template-columns:minmax(0,1fr);}
 .project-item{width:100%;max-width:100%;}
 .hero-heading{font-size:27px;}
}
@media print {
 body{background:white;color:black}
 .navbar,.info_more-btn,.hero-actions,.contact-form,.blog-posts {display:none!important;}
 .sidebar,.main-content,.portfolio-hero,article{border:0;box-shadow:none;background:white;color:black;}
}
"""
save(p,css)

# Project case-study shell can stay styled by the existing stylesheet, but
# block fake stats, preserve semantic metadata and bust old immutable caches.
p="public/project-detail.html"
s=edit(p)
s=s.replace("<title>Project | Mohammed Rilan</title>","<title>Engineering Case Study | Mohammed Rilan J</title>")
s=s.replace('<link rel="stylesheet" href="./assets/css/style.css" />','<meta name="description" content="Documented full-stack, mobile, SaaS and AI engineering case study by Mohammed Rilan J." />\n    <link rel="stylesheet" href="./assets/css/style.css?v=20261204-5" />\n    <link rel="stylesheet" href="./assets/css/style-enhancements.css?v=20261204-5" />')
s=s.replace('src="./assets/js/project-detail.js"','src="./assets/js/project-detail.js?v=20261204-5"')
s=s.replace('id="demo-link" target="_blank"','id="demo-link" target="_blank" rel="noopener noreferrer" hidden')
s=s.replace('id="github-link" target="_blank"','id="github-link" target="_blank" rel="noopener noreferrer" hidden')
s=s.replace('<div class="project-challenges" id="project-challenges">','<div class="project-challenges" id="project-challenges" hidden>')
s=s.replace('<div id="project-timeline">','<div id="project-timeline">')
s=s.replace('<section class="project-gallery" id="project-gallery">','<section class="project-gallery" id="project-gallery" hidden>')
s=s.replace('id="project-hero-image" alt="Project hero" loading="lazy"','id="project-hero-image" alt="Project artwork" loading="eager" decoding="async"')
# Remove obsolete inline lightbox script, its hardcoded handler is no longer used.
idx=s.find('    <script>\n        function openLightbox')
if idx>=0:
 end=s.find("    </script>",idx)
 assert end>idx
 s=s[:idx]+s[end+len("    </script>"):]
save(p,s)

# Homepage blog has an old duplicate click handler and unnecessary modal buttons.
p="public/assets/js/script.js"
s=edit(p)
start=s.index('    const readBtn = document.createElement("button");')
end=s.index('    const slug = getBlogPostSlug(post, index);',start)
s=s[:start]+s[end:]
s=s.replace('    detailLink.textContent = "Open detail page";','    detailLink.textContent = "Read article";')
s=s.replace('    const image = getSafeImage(project.image, "");','    const image = getSafeImage(project.image, "");')
# Make new hero CTAs switch article views, preserving hash.
needle='''  bindBlogCards();
  initContactFormHandler();
  staticFeaturesInitialized = true;'''
assert needle in s
s=s.replace(needle,'''  document.querySelectorAll("[data-section-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const section = link.dataset.sectionLink;
      const nav = [...navigationLinks].find((button) => button.textContent.trim().toLowerCase() === section);
      if (nav) { event.preventDefault(); nav.click(); }
    });
  });
  bindBlogCards();
  initContactFormHandler();
  staticFeaturesInitialized = true;''')
save(p,s)
print("HTML AND STYLE PATCHED")
