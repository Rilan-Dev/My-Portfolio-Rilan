# Premium Portfolio UI/UX Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Deliver a premium, responsive, bilingual engineering portfolio with a wide editorial layout, purposeful content hierarchy, accessible motion and a lightweight native-WebGL hero visual.

**Architecture:** Keep Vite + React 19 + TypeScript + React Router and the current content model. Replace the layered stylesheet with one tokenized design system, simplify the global frame, create an isolated WebGL hero component, and add browser-level visual/accessibility regression checks. Preserve the existing SSR/prerender, offline, analytics, backend and hosting pipelines.

**Tech Stack:** React 19, TypeScript, Vite 8, CSS, native WebGL 1, Playwright, axe-core. No new runtime dependency.

**Spec:** docs/superpowers/specs/2026-12-05-premium-portfolio-design.md

## Global constraints

- Source edits, commits and PR operations use the GitHub connector; BridgeHead is used for fetch/build/test/deploy and deployment verification.
- Work on `feat/premium-portfolio-ux` in an isolated `.worktrees/portfolio-ux` worktree.
- Do not change backend, credentials, hosting configuration, database, content data or public routes unless a regression test proves a required correction.
- Preserve all 44 projects, 19 articles, five CV PDFs/text files, existing metadata, privacy behavior and offline functionality.
- No added 3D/runtime dependency. WebGL failure must not break hydration or hide the hero.
- Every behavior change gets a test first and a demonstrated RED → GREEN cycle.
- Keep progress in `.superpowers/sdd/2026-12-05-premium-portfolio-redesign/progress.md`.

## File map

- `src/App.tsx`: shared site frame, responsive header, navigation, footer, reveal observer.
- `src/pages/Profile.tsx`: home hero, service/featured work hierarchy; preserve recruiter, resume and CV semantics.
- `src/components/Common.tsx`: section, card, tags and contact primitives.
- `src/components/HeroCanvas.tsx`: isolated WebGL shader, fallback, resize/visibility/reduced-motion lifecycle.
- `src/style.css`: replace accumulated overrides with one tokenized responsive design system and page/component styles.
- `index.html`: update theme-color only if needed by the chosen palette.
- `scripts/qa-vite.cjs`: desktop/tablet/mobile layout, RTL, WebGL fallback/reduced-motion, navigation, card, accessibility and existing behavior checks.
- `tests/ui-contract.test.mjs`: focused source/data invariants for design-critical constraints where a browser assertion is not appropriate.
- `docs/superpowers/specs/2026-12-05-premium-portfolio-design.md`: product/design decisions.
- `docs/superpowers/plans/2026-12-05-premium-portfolio-redesign.md`: this implementation plan.
- `docs/superpowers/sdd/2026-12-05-premium-portfolio-redesign/progress.md`: execution ledger (git-ignored).

## Task 1 — Establish design acceptance tests (RED first)

1. Extend `scripts/qa-vite.cjs` with a dedicated desktop design-contract pass:
   - At 1440×900, require one `.site-header`, no `.profile-panel`, a page canvas wider than 88% of viewport, one H1, one hero canvas and all expected primary actions.
   - At 768px, require a two-column project grid and no horizontal overflow.
   - At 390×844, require one-column cards, no horizontal overflow, visible hero CV/contact actions and a compact two-row header.
   - Require 6 featured project cards, 3 article cards, 44 directory results and 19 article directory results.
   - Require English LTR and Arabic RTL across home, directory and detail routes.
2. Add reduced-motion and no-WebGL fallback checks:
   - `prefers-reduced-motion: reduce` produces no reveal animation and no continuous shader loop.
   - A WebGL-disabled context still shows the static hero visual and readable content.
3. Add axe-core checks for home, project directory, project detail, article detail, contact and Arabic home.
4. Run the updated QA against the unchanged build and confirm the expected RED failure is specifically the missing redesigned shell, not a test/setup error.

**Expected:** baseline browser suite fails first on the new site-header/layout contract; existing unit/content tests remain green.

## Task 2 — Build the global frame and visual system

1. Add a small design-contract unit test for required palette tokens and structural selectors.
2. Run it and observe RED against the existing stylesheet/frame.
3. Replace `src/style.css` with a coherent design system:
   - warm neutral page canvas, deep ink hero, jade accent and muted slate text;
   - type scale, spacing scale, border/radius/shadow tokens;
   - 1680px page width and responsive gutters;
   - accessible buttons, links, inputs, focus states and card states;
   - page-specific styles for project/article directories, details, forms, timeline, privacy/admin and print CV.
4. Refactor `Frame` in `src/App.tsx`:
   - compact sticky header with brand, primary navigation, language control and contact action;
   - remove the persistent profile sidebar;
   - use one full-width content shell and a compact footer;
   - retain skip link, active-page state, RTL and private CV layout.
5. Run typecheck, focused tests, full unit/content tests and build.

**Expected:** no sidebar, wide content, consistent type/color/spacing, all legacy page semantics retained.

## Task 3 — Rebuild the home hero and purposeful content components

1. Add browser tests for hero copy/actions, meaningful metrics, service cards and selected-work/article hierarchy.
2. Add `src/components/HeroCanvas.tsx` with:
   - WebGL 1 vertex/fragment shader drawing an ambient orbital/network field;
   - shader compile/link error handling and CSS/static fallback;
   - resize handling with capped device pixel ratio;
   - one animation loop only while visible and eligible;
   - pause on document hidden, reduced-motion, save-data or mobile viewport;
   - complete cleanup of RAF, observer, listeners, buffers and program.
3. Refactor `Home` to an editorial hero: clear role/location/availability, short positioning copy, Explore work/CV/contact actions, factual project/article counts, human portrait and WebGL visual.
4. Refine `Section`, `ProjectCard`, `ArticleCard`, tags and service tiles:
   - clear hierarchy and reading measures;
   - 3/2/1 responsive grid;
   - consistent image ratios and contrast;
   - technology tags capped to the most relevant items;
   - keep evidence labels and avoid fabricated claims.
5. Add subtle IntersectionObserver reveal and hover transitions with a visible-by-default fallback and reduced-motion support.
6. Run targeted browser RED→GREEN, all unit tests, typecheck and build.

**Expected:** visually strong first viewport, meaningful WebGL accent, readable cards and restrained accessible motion.

## Task 4 — Full page critique, accessibility and responsive acceptance

1. Exercise home, hire, resume, CV, project directory, all representative project detail types, article directory/detail, contact, privacy and admin.
2. Check desktop 1820/1440, tablet 768 and mobile 390/360 widths; check Arabic RTL, long titles, technology labels, forms and print CV.
3. Run axe-core on the six specified representative routes; fix serious/critical violations and all contrast/name/label failures.
4. Verify WebGL fallback by launching Chromium with WebGL disabled and verify reduced-motion and save-data contexts.
5. Run Chromium + Firefox + WebKit (including iPhone emulation where available), all content/unit tests, build and existing 160-page prerender/SEO/offline checks.
6. Capture and inspect desktop/mobile screenshots; correct any visual imbalance, overflow, empty media, poor image crop or excessive whitespace.

**Expected:** full browser matrix passes, no critical accessibility violations, no content/route regressions.

## Task 5 — Review, merge and release

1. Perform a separate whole-branch code review against the design spec and this plan; record self-review if no independent reviewer tool is available.
2. Fix Critical/Important findings with tests and rerun the full suite.
3. Create PR to `main`, wait for build/browser checks and Firebase preview deployment.
4. Inspect the PR preview using CamoFox desktop and mobile screenshots; verify CV downloads, locale switch and navigation.
5. Merge only when checks and preview acceptance pass.
6. On the server, fetch/pull `main`, run clean build and smoke tests. Do not assume this portfolio needs Docker; it publishes `dist/`.
7. Verify Firebase Hosting and the canonical Cloudflare URL; check Vercel only if it is an active portfolio deployment target. Confirm backend health separately and do not change backend.
8. Record deployed commit and exact verified URLs. If a hosting pipeline is unavailable, leave it as an explicit release blocker rather than claim deployment.

**Expected:** merged main, clean server checkout, deployed frontends verified, exact remaining limitations reported.

## Review focus

- Does the hero canvas fail gracefully if WebGL, shader compilation or ResizeObserver is unavailable?
- Are RAF/listeners/observers released and paused when hidden?
- Can a visitor still use the site with JavaScript animation disabled or reduced motion enabled?
- Does the 1680px layout truly remove empty outer gutters without creating excessively long reading lines?
- Are Arabic nav and cards correctly ordered with technical strings preserved LTR?
- Are all existing CV/print, contact, privacy, offline and local draft flows unchanged?
- Are all images meaningful, loaded and correctly cropped? Are any fake metrics or product claims introduced?
- Does prerendering and hydration produce the same content and metadata?
