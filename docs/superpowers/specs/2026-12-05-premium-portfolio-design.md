# Premium Engineering Portfolio — Design Specification

**Date:** 2026-12-05  
**Status:** Implementation decision recorded; user explicitly requested autonomous execution without approval pauses.  
**Product:** Mohammed Rilan J bilingual engineering portfolio.

## Intent

Replace the current visually dated, constrained React/Vite presentation with a distinctive, credible engineering portfolio that communicates the person's work, technical judgment and evidence quickly. It must feel deliberately art-directed rather than like a generic admin dashboard or a collection of cards. The first screen should tell a recruiter who Rilan is, what he builds, where he is based, and how to review his strongest work or contact him.

## Current-state critique

The current production capture at 1820px shows a centered 1450px two-column shell with a 250px sticky profile card and a 24px gutter. This leaves large outer margins while compressing the actual content column. The same shell also consumes vertical space on mobile. The home page's system-map box is a static ring diagram with four small labels; it reads as decoration rather than proof of capability. The project directory uses four narrow cards at desktop, creating dense text and noisy technology chips. Technical-writing image areas are visually empty/low contrast in the captured viewport and do not establish an editorial hierarchy. Navigation, section titles, cards and buttons share similar visual weight. The 13.5KB stylesheet contains an initial generic style layer followed by repeated :root, body, nav, tiles, hero, mobile and CTA overrides, making the visual system difficult to reason about. There is no clear, reusable spacing/type/color scale.

## Goals

- Use the available viewport intentionally: one responsive content canvas, no permanent left profile rail, no arbitrary large side gutters.
- Create a recognizable, high-quality visual identity with clear typography, intentional whitespace, restrained color and strong contrast.
- Make the hero useful: identity, role, location/availability, proof points and primary actions; visual effects must support the engineering story.
- Give case studies and articles room to breathe with consistent image ratios, legible copy, meaningful labels, concise technology tags and clear next actions.
- Provide coherent visual treatment for home, recruiter overview, resume/CV, project and article detail, directories, contact, privacy and local admin pages.
- Preserve English/Arabic content, route aliases, RTL, structured data, CV downloads/printing, offline behavior, privacy and analytics behavior.
- Add subtle motion and one lightweight, original WebGL hero visual with robust fallbacks.
- Maintain performance, keyboard access, reduced-motion behavior, low-data behavior and responsive usability.

## Non-goals

- No rewrite of the content model, backend, analytics, database, routes, hosting or deployment architecture.
- No unsupported claims, invented project metrics, fake live status or decorative dashboard widgets.
- No heavy 3D dependency, autoplay video, scroll-jacking, cursor replacement, parallax that harms reading, or motion essential to understanding content.
- No loss of existing public URLs, CV variants, project evidence boundaries or bilingual metadata.

## Design decisions

The user asked for the work to proceed without approval pauses; the implementation choices below are therefore engineering decisions, not user-selected options.

### Approaches considered

1. **CSS-only visual refresh.** Lowest runtime cost and simplest maintenance, but it would not satisfy the requested WebGL/3D visual treatment.
2. **Three.js scene with models, lights and post-processing.** Offers a broad 3D toolkit, but adds bundle/runtime weight and complexity for a hero that only needs an ambient network/orbit motif.
3. **Native WebGL shader plus CSS motion (selected).** A small self-contained canvas draws a softly animated orbital/network field without a new dependency. CSS provides the static fallback, transitions and responsive composition. The renderer pauses when hidden, skips continuous animation for reduced-motion/save-data/mobile contexts, and falls back cleanly if WebGL is unavailable.

### Art direction

- **Canvas:** warm near-white / mist background with a deep ink hero surface.
- **Palette:** ink navy, warm white, slate neutrals, a restrained jade/teal primary accent and a small amber highlight. Avoid neon-on-neon gradients and large saturated panels.
- **Typography:** strong editorial headline scale, compact uppercase eyebrow labels, comfortable reading measure and predictable line lengths. Use a system-first stack; do not add a remote font request.
- **Layout:** a full-width sticky top navigation, centered wide page container (up to 1680px), consistent 32–64px responsive side padding, no fixed profile sidebar. Use a 12-column rhythm; 3-column case-study cards on wide screens, 2 on tablet, 1 on mobile.
- **Hero:** text and recruiter actions on the left; a purposeful shader-backed visual and compact identity/status card on the right. No fake charts, fake live telemetry or unexplained data.
- **Cards:** clear category, title, concise description, a small number of relevant technology labels and one obvious action. Preserve explicit illustrative-vs-real evidence captions.
- **Motion:** short opacity/translate reveals and subtle hover/focus states; no movement in reduced-motion mode.
- **RTL:** shared components and tokens, logical CSS properties, mirrored layout only where meaning requires it; technical labels/URLs remain LTR.

## Component and page treatment

- **Global frame:** compact brand, primary nav, language switch and contact CTA; remove the profile sidebar. Footer becomes a compact, deliberate close with social/contact links.
- **Home hero:** clear headline, short positioning statement, primary portfolio CTA, CV and contact actions, factual project/article counts and WebGL visual.
- **About/services:** concise editorial copy; service tiles use consistent hierarchy and only meaningful icons.
- **Selected work:** six featured case studies in a breathable 3-column grid; full directory retains search/category filters and all 44 projects.
- **Technical writing:** editorial cards with category/date, readable thumbnail treatment and 19-article directory.
- **Detail pages:** consistent breadcrumbs/back links, project contribution, stack, conceptual architecture, engineering decisions, evidence boundaries and related work.
- **Recruiter/resume/CV:** clear summary, experience timeline, skill groups, education and download/print actions; CV document remains print-safe and constrained to a readable page width.
- **Contact/privacy/admin:** preserve all existing form, privacy, offline-storage and draft-workspace semantics; restyle controls and states without changing security behavior.

## Acceptance criteria

1. At 1440px desktop, page content uses at least 88% of the viewport up to the 1680px max width; no profile sidebar remains.
2. At 390px mobile and 768px tablet, there is no horizontal overflow; navigation, hero actions, filters, cards and forms remain usable.
3. The first screen contains one clear H1, role/location/availability, portfolio/CV/contact actions and a useful visual.
4. Featured work is readable at 3/2/1 columns across desktop/tablet/mobile; all 44 project records and 19 articles remain reachable and searchable.
5. English and Arabic page shells preserve lang/dir, navigation and canonical/hreflang metadata; no clipping or overflow in RTL.
6. WebGL is decorative, transparent and non-blocking; static fallback renders without WebGL; animation stops for reduced motion, save-data, hidden tab and mobile.
7. Keyboard focus is visible, semantic landmarks/headings are preserved, controls have labels, contrast meets WCAG AA, and reveal effects never hide content when JS/observer is unavailable.
8. Existing routes, downloads, contact behavior, privacy settings, local draft behavior, service worker and backend are unchanged.
9. Full unit/content tests, build, Chromium/Firefox/WebKit regression and axe accessibility checks pass.
10. PR preview and production URLs render the new version; verify the deployed release, not only local build output.
