# Portfolio implementation and acceptance plan

| ID | Priority | Status at 2026-12-16 baseline | Work / acceptance gate |
|---|---|---|---|
| SEC-01 | P0 | Complete (source recovery only) | Recover trusted tracked tree; verify both ancestry paths; run integrity gate before dependency install/build; compare deployed content. |
| SEC-02 | P0 | Open | Investigate history, provider build/deployment/audit records, credentials and account access; rotate/revoke affected credentials using authorized provider controls. Document scope privately. |
| SEC-03 | P0 | Open | Audit all historical refs for suspicious paths/scripts; protect main against unauthorized history rewrites; review dependencies and related repositories before execution. |
| PR-01 | P0 | Resolved; drafts closed without merge | Resolve two stale draft Vercel PRs without importing suspect changes or overriding privacy consent. |
| CAT-01 | P1 | Partial | Prior inventory: 100 GitHub repositories, 39 Vercel projects, one Cloudflare tunnel with 38 routes. Reconcile changed inventory and inspect source with ownership/confidentiality boundaries; do not publish internal origins. |
| CAT-02 | P1 | Partial | 53 bilingual cases, 17 screenshot cases, 12 recordings as of previous release. Add real, sanitized evidence and source-backed case studies, verify each public link independently; clearly distinguish entry, marketing, restricted, unavailable and functional demo. |
| OPS-01 | P1 | Partial | Six unavailable directory cases plus NexaHub primary domain. Inspect origin/dependencies and application ownership before recovery; keep verified fallback and avoid blanket shared-service restarts. |
| UX-01 | P1 | Partial | Verify sorting, search, locale, responsive layout, reduced motion, WebGL pause/resume, keyboard and screen-reader accessibility; test exact release and record regressions. |
| UX-02 | P2 | Open | Independent human design review; physical Android/iOS browser/PWA acceptance (no native portfolio APK assumed). Device availability and test evidence required. |
| REL-01 | P0 | Recovery release passed | GitHub reviewed PR, CI, server fast-forward, clean worktree, hosting parity, explicit rollback reference. No indiscriminate merges of stale feature branches. |
| DOC-01 | P1 | Portfolio records created | Maintain this plan and NEXT_ACTION.md with exact revision, actual results, blockers and next owner; keep private cross-project handoff separate. |

Prior inventory is dated, not a live uptime guarantee. Record red/green tests where applicable. Keep private security evidence outside the public portfolio repository.

## Verification record

PR #35 recovery merge `8919e9ee9497efef900a1cb9476bbb0034e32345`. Exact candidate 5/5 pre-install, 23/23 unit, 219/219 browser; GitHub browser/Firebase preview success. Server fast-forward clean and postmerge build 23/23; Firebase production run 49789533024, both Vercel deployment checks successful; nine selected frontend asset hashes matched on all three hosts. No historical incident clearance. Fourteen of 34 screened branch tips flagged before recovery; branch-protection read denied. No unrelated service changes.

- REL-02: Complete for PR #37 production runtime. Cross-provider artifact verification: publish deterministic release.json at build time, ensure service worker and manifest revalidate, compare production HTML/bundles/manifests against exact local build. Do not claim deployed until the verifier passes each origin.

## Three-provider production acceptance — 2026-12-16

- PR #37 merged `a0406e029285fcc81c3880697c349f5ab0abd5c9`. Fresh local candidate: integrity 5/5, unit 24/24, browser 219/219, 178 prerendered routes; GitHub browser regression and Firebase preview succeeded. Postmerge exact-tree build passed and clean server checkout fast-forwarded (BridgeHead cmxqaiqgt01o7oq0b6s8qbpaq).
- Firebase production workflow 49834216641 success; Vercel production deployment dpl_6NkZXXMC1UUNbGEPYU5VFam7ZJKC READY at exact merge SHA, backend status success; Cloudflare dashboard active version d64d8e94, main PR #37, 100% traffic and Ready.
- All three public production origins passed the committed verifier: release `1e02d9535ddd0f88c6d6a5096af04f401cede4a46a17beda17679e2e14d25ee9`; 12 files per host, 36 exact-byte SHA-256 comparisons plus release manifest checks. Firebase/Vercel evidence cmxqajniv01ojoq0bt7xrd8gx; Cloudflare cmxqak72o01ouoq0b7t9pjurt. Cache header check cmxqakmqf01owoq0bk4uunwia confirms Firebase and Cloudflare sw.js no-cache/no-store, Vercel sw.js no-cache, release.json no-cache/no-store on all three. Previous Firebase one-hour cache corrected.
- Hosting release acceptance PASS for this exact runtime. Remaining incident, branch protection, repository coverage, additional demos/media, unavailable origins and physical/human UX gates stay open. No historical compromised revision rerun, credential values inspected, native application installation or unrelated Docker change.
