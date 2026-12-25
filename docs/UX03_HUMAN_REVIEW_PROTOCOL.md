# UX-03 — independent human review protocol (prepared 2026-12-25, session 13)

Scope: the UX-03 acceptance gate requires an **independent human reviewer** —
a person other than the owner — to review the release candidate in the
preview environment. Automated agent review (including everything this
sandbox series runs) explicitly does not satisfy this gate. This document
prepares the protocol so the review can start the moment the Development
preview is deployed.

## 1. Prerequisites (owner-side, in order)

1. Security containment checklist completed (incident doc §8) and the
   Development branch published from the verified export
   (`docs/project-control/SESSION_12_REPORT.md` §6 records the apply steps).
2. Preview deployed and byte-verified, e.g. Vercel preview of Development:
   `node scripts/verify-release.mjs <preview-url>` must print
   `PASS <preview-url> 063847e3… 12 files`.
3. A reviewer who is not the owner and not an automated agent, with a
   desktop browser and a mobile device (or responsive devtools), recruited
   and briefed with this document only.

## 2. What the reviewer evaluates (30–45 minutes)

Each item is pass/fail with a one-line comment; anything failing gets a
screenshot and the route URL.

| # | Area | What to check |
| --- | --- | --- |
| 1 | First impression | Home page loads fast, hero visual renders, no layout jump |
| 2 | Navigation | Header menu works on every page; no dead ends; back behavior sane |
| 3 | Work directory | `/work/` — filtering, sorting, search; results update correctly |
| 4 | Case depth | Open 3+ project pages incl. one flagship (e.g. clara-ai-platform): media loads, evidence sections read well |
| 5 | Bilingual | Switch to Arabic (`/ar/`): layout mirrors (RTL), no broken words, logo reads "R." not ".R" |
| 6 | Media | Images and video evidence load and play; captions make sense |
| 7 | Mobile | On a phone-width viewport (or real phone): menus, cards, text usable; no horizontal overflow |
| 8 | Contact/hire | `/contact` and `/hire` render; CTAs clear and honest |
| 9 | Accessibility basics | Keyboard tab order sensible; text contrast readable; motion respects reduced-motion preference |
| 10 | Offline/PWA (optional) | After first visit, airplane-mode reload of a visited page still renders |
| 11 | Overall verdict | Would this portfolio convince you as a hiring manager? One paragraph. |

## 3. Evidence to capture

- Reviewer name/role and declaration of independence (not the owner, no
  automated tool verdicts).
- Date, preview URL, and the release fingerprint shown by
  `<preview-url>/release.json` (must be `063847e3…` for this candidate).
- The completed table above (pass/fail + comments), plus screenshots of any
  failure.
- Browser/OS/device used for each pass.

## 4. Recording the outcome

The owner files the completed review as
`docs/UX03_HUMAN_REVIEW_<date>.md` (or attaches the reviewer's own document)
and records the verdict — PASS / PASS-with-notes / FAIL — in
`docs/project-control/NEXT_ACTION.md`. A FAIL on any item reopens the item
as a defect; it does not block recording the review itself. Physical
Android acceptance (UX-02C/02D) is a separate gate and is not substituted
by this review.
