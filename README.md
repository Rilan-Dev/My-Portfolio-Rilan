# Mohammed Rilan J · Full-Stack & AI Engineer

A professional portfolio for full-stack, mobile, SaaS and applied AI engineering.

**Live website:** https://my-portfolio-rilan2025.web.app/
**Printable resume:** https://my-portfolio-rilan2025.web.app/resume.html
**Source:** https://github.com/Rilan-Dev/My-Portfolio-Rilan
**Location:** Dubai, United Arab Emirates

## What is included

- **24 documented case studies:** practical contributions to RAG/agent applications, full-stack SaaS, business CMS, enterprise data workflows and Flutter/Android products. Unavailable domains and private repositories are not presented as public demonstrations.
- **Three engineering articles:** retrieval quality, release reliability and responsive UX.
- **Professional resume:** print-friendly, sourced from the owner's master career profile and newer approved resumes, with no passport, visa, DOB, salary or unsupported performance metrics.
- **Responsive, accessible experience:** keyboard focus, mobile layouts, reduced-motion support, descriptive image alternatives, working project-detail routes, semantic HTML and clear calls to action.
- **Optimized artwork:** selected thumbnails and portrait compressed from ~7.51 MB to ~0.286 MB (96.2% smaller). Original artwork remains available for source reference.
- **Secure static publication:** committed, reviewed content renders without any public Firestore read/write request, and without depending on expired remote image tokens.

## Design system and UI/UX acceptance

The portfolio uses a custom editorial dark design with Space Grotesk and DM Sans,
warm gold/teal highlights, responsive profile navigation and lightweight original
SVG covers for **all 24 case studies and three articles** (illustrations, not fake
product screenshots). The portfolio is searchable with category filters, provides
a clear empty state and initially shows eight projects to make long mobile
sessions easier to navigate. Additional projects are revealed on demand.

Accessible design patterns include semantic landmarks, visible keyboard focus,
at-least-44px primary controls, alt text, reduced-motion support, safe-area-aware
mobile navigation, and no scroll-triggered animation dependency for content.
The contact form opens an email draft; it never claims a message was sent.

For the audit findings, test matrix and before/after screenshots, see
[docs/UX_REVIEW_20261204.md](docs/UX_REVIEW_20261204.md).

To run browser acceptance locally, install Playwright separately and its Chromium
browser, then run:
```bash
npm run build
QA_PHASE=acceptance node scripts/qa-ux.cjs
```
The test covers five widths, all five sections, the standalone resume, case
study, article, login and admin entry pages, all 24 project slugs, three article
slugs and search/filter interactions. Browser test outputs are gitignored.

## Technology

HTML, CSS, JavaScript ES Modules, Firebase Authentication/Firestore/Storage (legacy admin only; public contact uses a mailto draft), Firebase Hosting, GitHub Pages, GitHub Actions. Professional case studies cover Next.js, React, TypeScript, Django, Laravel, ASP.NET Core, Flutter, Qdrant and cloud deployments.

## Run locally

This is a static site; no bundler or application build is required. The optional npm build script runs validation only, including for Cloudflare Workers Builds.

```bash
python3 -m http.server 8080 --directory public
# http://localhost:8080/
node scripts/validate-portfolio.mjs
# Equivalent CI validation: npm run build
```

The scripts are ES modules and need an HTTP origin.

## Content and asset integrity

The static release must pass both the portfolio schema checks and the new
scripts/check-content-integrity.mjs test before deployment. Run npm run build
(or npm test) locally; GitHub Actions uses the same build gate.

The integrity check covers all 24 documented project pages, three articles,
profile contact details, resume experience, education and skill groups,
service artwork, project/article SVG covers and internal HTML asset references.
Null values, blank published text, missing local assets, duplicate slugs,
and malformed external URLs fail the build.

**Public demonstrations are optional, not placeholders.** Some genuine client
systems and repositories are private or unavailable for public linking.
Their case-study pages provide an explanatory note and direct contact action
rather than empty links. Unpublished testimonials and client logos are not
rendered; never invent endorsements to fill unused data collections.

If fetching the approved JSON snapshot fails at runtime, visitors see a
retry/contact notice instead of an unexplained blank page.

## Content management

- **Published baseline:** public/data/exported-portfolio.json; keep data/exported-portfolio.json identical.
- **Client UI:** public/index.html, public/assets/js/script.js and public/assets/css/.
- **Case studies:** public/project-detail.html and public/assets/js/project-detail.js.
- **Articles:** public/blog.html and public/assets/js/blog-detail.js.
- **Printable resume:** public/resume.html.
- **Legacy authenticated administration (untrusted shared project; do not treat as a secure production CMS):** public/admin.html and public/assets/js/admin.js.
- **Firebase config:** public/assets/js/firebase-config.js; the existing Firestore project is love-3f982, not the Hosting project. Avoid changing the project without migration.
- **Editing and publication:** the legacy admin can save edits in its separate Firestore document, but these edits are deliberately not read by the public site while that shared project is insecure. To publish reviewed updates, update both JSON snapshots through a GitHub PR and CI release.

## Deployment

Pull requests run a static validation and Firebase preview. After merge, GitHub Actions validates and deploys the public directory to Firebase Hosting. GitHub Pages publishes the repository's public mirror. Check the Actions tab for the latest main commit.

Cloudflare Workers Builds previously failed because npm run build had no package.json. A dependency-free build script now validates the static files, and wrangler.jsonc declares the existing portfolio worker with public/ static assets. Local Wrangler deploy dry-run passed. Cloudflare preview and production deployment remain managed by the connected Workers Builds integration.

## Privacy, content accuracy and backend access

See [SECURITY_AND_CONTENT.md](SECURITY_AND_CONTENT.md) for the scoped security policy template, source provenance and mandatory checks before updating live Firebase rules.

**Important:** the existing love-3f982 Firestore and Storage instance is shared with other applications. Do not replace its global rules with the portfolio rules files. Merge just the portfolio-specific paths after backing up and testing the existing production policy. Hosting deployments do not deploy database/security rules.

No claims of external paid user counts, live customer totals, uptime percentages, satisfaction scores, model accuracy or completed prototypes are published without independent evidence. Only publicly verified links are shown; login-gated services are labelled.

## Contact

Email: mohammedrilan.ksa@gmail.com
LinkedIn: https://www.linkedin.com/in/mohammed-rilan-j-095b5a21a
GitHub: https://github.com/Rilan-Dev

**License:** MIT (code). Project names, client brands and images belong to their respective rights holders.
