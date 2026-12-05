# Mohammed Rilan J — bilingual engineering portfolio

Native Vite + React + TypeScript with React Router and one responsive stylesheet. English and Arabic use the same components and routes; only the content and labels change.

## Development
Use Node 22.12+.
- npm ci
- npm run dev
- npm run typecheck
- npm test
- npm run build
- npm run preview
- npx playwright install chromium firefox webkit
- QA_WEBKIT=1 npm run qa (includes desktop and iPhone-emulated WebKit)

## Source
src/App.tsx defines the shared layout; src/pages and src/components provide reusable UI. src/content selects typed data from data/exported-portfolio.json and the Arabic translation files. src/entry-server.tsx provides React server rendering through Vite SSR. src/sw.ts is the compiled public-only offline worker. public/ contains assets and existing CV downloads, not page templates.

The native Vite build creates dist/ with React-prerendered pages and hashed application, content and framework bundles. No Arabic page source duplication. Existing direct URLs and legacy detail links remain supported. The generated HTML documents are deployment artifacts, never maintained source.

All three hosting platforms publish dist/. See DEPLOYMENT.md. The separate owner-only backend is deployed and its restricted production database connection is configured. Authenticated persistence is verified by the owner-only GitHub workflow. Never put database credentials into Vite variables. Production analytics is enabled at the API level but defaults to no collection in each browser. Optional consent controls are under Privacy. Only coarse categories and rounded TTFB/FCP are sent after opt-in; GPC/DNT and withdrawal suppress collection. Synthetic samples are excluded from visitor aggregates. See backend/README.md.

Historical phase reports describe the retired static implementation; Git preserves its history.
