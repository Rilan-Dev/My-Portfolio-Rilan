# Vite native migration

Baseline main 7a5cec4; isolated feature/vite-native-portfolio worktree.

- Shared React TSX layout, routes, profile, directory, project, article, CV, contact, privacy and local draft components.
- Existing dark engineering/sidebar design reimplemented, not pixel-identical. English/Arabic switch retains route, applies RTL/LTR, and shares all components and CSS. Translated technical data, profile, captions and article text retained. Product names and downloadable English CVs remain English.
- Preserved 44 case studies, 19 articles, 44 conceptual flows, six recorded demos and five PDF/TXT CV pairs.
- Removed legacy HTML templates, duplicate public snapshot, DOM scripts and obsolete CSS. Root index.html is the only maintained HTML source. Vite client and SSR builds produce 160 route documents, 150 indexable. Generated artifacts are ignored by Git.
- Native Vite bundle splitting and TypeScript service worker. No iframe, embedded legacy HTML or old UI script runtime. Public-only offline cache excludes contact, admin, videos, downloads and APIs.
- Existing backend and optional Worker services remain separate native server code. No database credential changes; analytics disabled.
- Automated acceptance is documented in VITE_QA_RESULTS.json. Physical device, manual editorial and screen-reader acceptance remain separate.
