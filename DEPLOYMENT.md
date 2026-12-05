# Shared Vite frontend deployment

Use Node 22, npm ci, npm run build. Publish dist/ only.

- Firebase Hosting: GitHub Actions builds locked dependencies and publishes dist.
- Cloudflare Workers Builds: native Vite build, wrangler assets.directory = ./dist.
- Vercel: Vite preset, npm ci, npm run build, outputDirectory dist.

All three use the same React/TypeScript application. The canonical domain remains portfolio.mohammedrilan-ksa.workers.dev. No blanket SPA success-status rewrite for unknown URLs. Existing assets, download paths, route aliases and bilingual metadata are preserved.

Before release: run typecheck, content and backend tests, Vite build and browser regression (QA_WEBKIT=1 npm run qa after installing Chromium, Firefox and WebKit). Verify preview and production HTML routes, JS bundles, CV PDFs, service worker, sitemap and 404. Revert the reviewed migration PR to roll back. Existing Firebase rules, Cloudflare optional bindings, separate Vercel backend and old Vercel portfolio must not be changed. The isolated database is connected. Production opt-in performance analytics can be disabled independently by unsetting PORTFOLIO_RUM_ENABLED in the backend project and redeploying; never move its database credential into the frontend.
