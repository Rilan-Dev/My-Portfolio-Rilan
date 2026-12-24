# Visual UX walkthrough — 2026-12-24 (fifth sandbox session)

Executor: Z.ai sandbox. Scope: visual inspection of the release-candidate content
added in the second and third sandbox sessions (commits `850fb68`, `bad97e4`) —
the `/hire` recruiter positioning, the Live products section, and the
interactive-ai-interface evidence pair. This content had passed functional QA
(headings, overflow, RTL, page errors) but had not been visually inspected.

Method: local `vite preview` of the accepted candidate build (`e88bac06…8f9c`),
Chromium headless, 1280×800 desktop viewport, six route captures plus two
targeted media-block captures; each screenshot reviewed by an independent
vision model, plus DOM-level verification of media element loading.

## Results

| Page | Check | Result |
| --- | --- | --- |
| `/hire` (EN) | Professional positioning lead present near top | PASS — "I design and ship production AI platforms, multi-tenant SaaS and the infrastructure that runs them…" with eyebrow "OPEN TO ENGINEERING OPPORTUNITIES · DUBAI" |
| `/hire` (EN) | Layout quality | PASS — clean hierarchy, no overlap, no broken elements |
| `/hire` (EN) | Live products section | PASS — all five flagship cards (Clara AI Platform, CamoFox, BridgeHead, NexaHub, DUR), each with a "Primary website" pill linking to its authoritative domain, plus the unauthenticated-scope note |
| `/ar/hire` | RTL rendering | PASS — correct right-to-left layout, correct Arabic shaping and glyphs, mirrored structure; only technical terms (SaaS, Kubernetes, product names) remain Latin as intended |
| `/work/interactive-ai-interface` (EN) | Real capture displayed | PASS — hero shows the actual conversation-workspace UI capture (sidebar, chat cards, composer), not a placeholder |
| Same | Evidence status card | PASS — "rendered in an unauthenticated browser on 24 December 2026… authenticated workflows and marketing metrics remain unverified" |
| Same | Media block | PASS — `<video>` present with the evidence JPEG poster and the WebM source; poster renders the workspace UI; caption begins "Silent recording of the unauthenticated public website…" |
| `/ar/work/interactive-ai-interface` | RTL + media block | PASS — mirrored layout, correct glyphs, video player with poster and Arabic caption; evidence image loads at full resolution (naturalWidth 1280) in both locales |
| All pages | Overflow / page errors | PASS — 0px horizontal overflow and zero console page errors on every captured route |

## Minor cosmetic observations (recorded, not fixed)

1. On the Live products cards, the domain pills wrap mid-word at this width
   (e.g. `clara.ai.amazetechch` / `lans.com` across two lines). Links work and
   the text is readable; a one-line CSS change could prevent it. Left
   unfixed deliberately: any style change would change the release fingerprint
   and require re-running the full browser acceptance. Candidate for the next
   content release.
2. In RTL, the mirrored logo mark reads ".R" instead of "R." — an artifact of
   intentional RTL mirroring; no action taken for the same reason.

No functional or layout defects found. The walkthrough does not replace the
physical-device and independent human review gates (UX-02C/02D, UX-03), which
remain open.

## Follow-up fixes — sixth sandbox session (same day)

Both cosmetic observations were fixed in the next development iteration and
verified on the new release candidate `063847e3…0438`:

1. **Domain-pill mid-word wrapping** — Live-products hostnames now render with
   break opportunities only after dots (`<wbr/>`), and `.product-tile
   .card-visit` overrides the inherited `overflow-wrap:anywhere` with
   `normal`. Verified visually: `clara.ai. / amazetechclans. / com` style
   breaks only at dot boundaries; zero horizontal overflow at 1280px and at a
   480px narrow viewport.
2. **RTL logo mark** — `.brand-mark` and `.footer-mark` now carry `dir="ltr"`,
   so both read "R." in Arabic pages. Verified in the rendered AR header and
   footer.

A search/social-meta verification on the same candidate found and fixed two
further issues: case-page meta descriptions were the full project descriptions
(340–472 characters, truncated by search engines) and one title exceeded 70
characters. Descriptions now clamp at a sentence boundary to at most 158
characters (both locales, sentence-preferring, ellipsis only when no sentence
fits); titles fall back to the product name before the em dash when the full
title overflows. Sitemap (170 URLs), og:title/description/image/url, canonical
and hreflang alternates verified present on all sampled pages in both
languages; og:image assets verified to exist.

Full acceptance re-run on `063847e3c9a52cb9fe20c685f6eee0300dc50b472f52ddaefce486a51d240438`:
typecheck + content integrity 54 + unit 25/25 (build chain), qa-vite 228/228,
cross-browser 32/32 on a strict local preview. Not deployed; production
remains on `5f83cf72` pending authorized access.
