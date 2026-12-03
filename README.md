# Mohammed Rilan — Full-Stack & AI Developer

A responsive, data-driven portfolio showcasing web applications, backend services, Flutter/mobile projects and AI engineering.

**Portfolio:** [Firebase Hosting](https://my-portfolio-rilan2025.web.app/) · [GitHub Pages mirror](https://rilan-dev.github.io/My-Portfolio-Rilan/)  
**GitHub:** [Rilan-Dev](https://github.com/Rilan-Dev) · **Location:** Dubai, UAE

## What this portfolio includes

- **About:** Background and services in full-stack and AI development.
- **Experience & skills:** Technologies, engineering work and project history.
- **Projects:** Web, mobile, and AI software with summaries and published links where available. Projects without a public demo use an internal detail page rather than a dead link.
- **Blog & contact:** Technical notes and a Firebase-backed contact form.

The public site uses semantic HTML, accessible keyboard focus, responsive mobile navigation, image fallbacks, reduced-motion preferences and a static content fallback if Firestore is unavailable. Expired third-party image links are replaced with checked-in project artwork, while known legacy template copy is corrected at render time without writing to Firestore.

## Technical overview

**Frontend:** HTML5, CSS3 and JavaScript ES modules  
**Backend services:** Firebase Authentication, Firestore, Storage and Analytics  
**Hosting:** Firebase Hosting + GitHub Pages repository mirror  
**Illustrative project stacks:** Next.js, React, Django, Python, Flutter, PostgreSQL, Docker and AI/RAG services

Public content is read from Firestore document `portfolio/default`. The admin interface at `/admin.html` manages the content. A bundled JSON export at `public/data/exported-portfolio.json` is used only when live content is absent or unavailable.

## Local development

No bundler, package installation or npm build step is required.

```bash
python3 -m http.server 8080 --directory public
# http://localhost:8080
```

Validate the static deployment and portfolio backup with:

```bash
node scripts/validate-portfolio.mjs
```

ES modules require a local HTTP server; opening the HTML file directly from disk does not work reliably.

## Content editing

1. Update published content through the Firebase-powered admin area.
2. Export/sync the new data into both `data/exported-portfolio.json` and `public/data/exported-portfolio.json` for resilience.
3. Check that project links work, local assets exist and professional claims are accurate.
4. Submit changes in a PR; the preview workflow validates the static site and attempts a Firebase preview.

**Important:** Updating the backup JSON alone will **not overwrite** existing data in Firestore. It is intentionally a fallback, not a migration mechanism.

## Deployments

The main-branch GitHub workflow validates the repository and deploys the `public/` directory to Firebase Hosting. The previous `npm ci && npm run build` step was invalid because this is a static site without `package.json`. See [DEPLOYMENT.md](DEPLOYMENT.md) for the Firebase CLI workflow and rollback.

The Hosting project in `.firebaserc` is `my-portfolio-rilan2025`; the existing frontend Firebase configuration currently points to `love-3f982`. Do not change this cross-project setup until the hosting owner and Firestore content have been verified and migrated. Hosting-only deployments do not publish Firestore or Storage security rules.

## Security & privacy

- Do not commit Firebase service-account files, tokens or private account data. Browser Firebase configuration is not a server credential.
- Protect Firestore/Storage **write** permissions with an explicit admin-role policy, not just `request.auth != null`. Roll out updated rules only after the intended admin accounts have the correct role.
- Verify the rights to use any employer/client logo and testimonial before making it public.
- Keep production contact information current; do not publish personal birthdates or private information unnecessarily.

## Contact

[GitHub](https://github.com/Rilan-Dev) · [Email](mailto:mohamedrilan.dev@gmail.com)

License: MIT.
