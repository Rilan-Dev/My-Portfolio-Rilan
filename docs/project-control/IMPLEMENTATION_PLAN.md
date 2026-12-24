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
| UX-02 | P2 | Partial: Android browser/target-offline passed | Independent human design review; physical Android browser/PWA acceptance (no native portfolio APK assumed). Physical iOS excluded by owner. Device availability and test evidence required. |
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

## Physical Android acceptance — 2026-12-16

- Device: USB-authorized Infinix X6831, Android 13, Chrome 159.0.8154.58, 1080x2460 physical resolution, 360x728 CSS viewport, DPR 3, five touch points. Prior baseline rendered 53 cards and matched release fingerprint. Fresh tests used the existing portfolio Chrome target via ADB/CDP on the Windows runner; no native app installation or device permission change.
- BridgeHead execution cmxqbfgk401y7oq0br4ityl1b, exit 0: evidence sort and zero overflow; video filter returned 12 projects and URL state; Arabic RTL preserved sort/filter; reset returned 53 and cleared URL query; browser-protocol text entry found Forge AI; case navigation and layout passed; homepage rendered WebGL in intentional mobile static mode, zero overflow. Desktop pause/resume control is deliberately hidden at this mobile viewport; animation toggle is not a physical-mobile PASS claim.
- Execution cmxqbgfkx01ysoq0bo5niei9c, exit 0: service worker controlled the page; manifest present; Chrome installability errors empty; cached hire and work routes present. Target-scoped offline emulation rendered 53 cards, navigator.onLine false, zero overflow. Network restored in finally. Actual home-screen installation/standalone launch and physical radio-off testing not performed. Browser was backgrounded while another app was active; no foreground takeover or new browser tab. Subsequent cross-host mobile repeat failed because the debug socket was unavailable; ADB remained authorized and temporary forward removed. No iOS or independent human review.
- Fresh three-origin artifact verification cmxqbfv8801ygoq0b80onujq0: 36/36 selected file hashes matched, release 1e02d9535ddd0f88c6d6a5096af04f401cede4a46a17beda17679e2e14d25ee9. Firebase run 49834951723 previously succeeded. Static hosting has no Compose configuration.
- Security follow-up: pre-install integrity 5/5; npm audit with and without dev dependencies returned zero reported vulnerabilities (cmxqbho6m01zmoq0b5xv5otdn, cmxqbhwgi01zuoq0bihrlha1c). Rulesets endpoint returned empty; branch protection read remains forbidden. Registry audit does not establish historical credential or source safety. No credential rotation or branch history modification performed.

### Next acceptance gates

- Physical Android interactive browser acceptance on Cloudflare: PASS for above scope. Actual PWA installation and launch, cross-host physical interaction and independent human UI review remain open. Do not turn static mobile motion into a forced animation merely to expose desktop controls.
- Continue SEC-02/03 historical incident/branch protection, CAT-01/02 source and evidence coverage, OPS-01/02 unavailable origins/NexaHub. Keep verified fallback links and shared services intact.

## Owner-approved scope update — 2026-12-16

Physical iOS acceptance is excluded from the active completion gates at the owner's request (no iOS device). Historical notes remain evidence, not active requirements. Retain responsive and WebKit automated compatibility tests. Android browser/PWA standalone installation remains an active gate. The attached Android device is currently running another application; no foreground takeover or installation was performed. ADB remains authorized.

- New reproducible defect: offline deep links containing supported directory query parameters failed with ERR_INTERNET_DISCONNECTED (BridgeHead cmxqbvzv50245oq0bca69u0mm). Fix permits only same-origin GET navigation for /work/ and /ar/work/ with the existing category/q/access/sort keys; network-first with cached canonical shell fallback. Unknown parameters, APIs, assets with queries and unrelated routes remain excluded. Query strings are never added to offline cache keys. Regression covers offline filtered reload, language switch and unknown-query exclusion. Verify before release.
- Application probe: NexaHub custom domain 502; Vercel fallback initially 404, repeat 200 and assigned production READY. No removal based on transient result. Clara custom endpoint returned 502 in latest single sweep; recheck before changing its advertised status. Dynamic UI custom domains 200; TalentBridge connection failed. NexaHub self-host API unhealthy, seven source modifications; no shared service mutation.
- Firebase workflow 49840537232 succeeded for previous docs-only release. Continue historical security review and independent human UI acceptance; no iOS gate in active list.

## Offline directory release acceptance — 2026-12-16

- PR #40 merged `df51e13c7884386fb56918b2f19d934a43fd3ce9`. Red reproduction cmxqbvzv50245oq0bca69u0mm: offline filtered navigation disconnected. Green isolated build cmxqbx490024eoq0b1it434ka: 5/5 pre-install, 24/24 unit, 220/220 browser, 178 generated routes. GitHub browser CI 49842952245 and Firebase preview 49842952282 passed. AlmaLinux fast-forward and exact postmerge build passed (cmxqc03z80257oq0bsufinvnv).
- Firebase production workflow 49843455523 success; Vercel frontend/backend success. Cloudflare dashboard confirmed version fefe4e93 Ready, 100% traffic, PR #40. Initial Cloudflare artifact mismatch detected during rollout; final strict verification cmxqc26070267oq0bihkfte3a passed 12/12 artifacts on each host, 36/36 total, fingerprint 2c8f1e754bfbd57caa82729d4c66317af5ff011890a66adcfbdebfed3c4b7671. No provider cache rule changed to bypass the verifier.
- Independent production automated Chromium test at 360x728 cmxqc4fb1027boq0bq49tpmfy: all three origins controlled by their service worker, filtered offline deep link rendered 12 cards, Arabic locale/filter preserved on offline reload, no overflow. This is browser emulation, not a fresh physical-device test of PR #40.
- Owner-approved physical iOS exclusion remains final for this scope; do not re-add to pending list. ADB confirmed connected Android; another app was foregrounded and no portfolio WebAPK package was listed. Actual Android home-screen installation/standalone and new-release physical cross-host tests remain open; independent human UX review remains open. No OS-level network, permission, app installation or foreground changes performed.
- Fresh inventory: 100 accessible repos (43 public, 57 private); six named root layouts inspected, two repositories reported empty. Three previously flagged bootstrap paths remain; no execution or safety certification. This is not exhaustive source review. Repeated NexaHub primary and Clara domain checks returned 502; NexaHub alternate returned 200 on two repeats after initial 404, Vercel production READY. TalentBridge failed connection. No unrelated service start/restart or unsafe source modification. Reconcile Clara availability before next catalog release and investigate origins separately.

Active next gates: historical incident/branch protection, remaining source/evidence coverage, unavailable origins, Android standalone installation and fresh physical-device acceptance, independent human UX review. No physical iOS gate.

## 2026-12-24 acceptance update

REL-05/06/07 complete for PR #43; 36/36 live artifact comparisons passed. See NEXT_ACTION.md for exact fingerprint and remaining gates. REL-02/03, SEC-02/03, CAT-01 through CAT-05, OPS-01/02, UX-01/02C/02D/03 remain open or partial. DOC-01 updated; DOC-02 outbound reference added, reciprocal update pending.

## 2026-12-24 second sandbox session update

- PR #45: validated independently (CI 5/5; sandbox 96/96 across three providers including real Firefox 304 revalidations); still open on GitHub — merging requires authorized access. Fix carried on local Development as bf76df6.
- CAT-03/CAT-04: primary/secondary domain labeling verified complete for all multi-link projects; interactive-ai-interface added as the 21st primary-domain media pair (provenance, bilingual captions, SHA-256, docs/IAI_EVIDENCE_CAPTURE_20261224.json). Remaining 33: 27 case-only with no live origin by design, 5 unavailable (recovery needs authorized server inspection), 1 store listing. No fabricated media for projects without a live public origin, per the evidence contract.
- OPS-01 probe: all 26 documented links returned HTTP 200, including Clara and NexaHub primary domains previously returning 502. Snapshot recorded; advertised states unchanged pending owner review.
- CAT-02: 54/54 bilingual cases with EN/AR parity confirmed by the integrity gate; deep source review still partial (33 root-reviewed, 19 mapping-pending, 1 empty).
- New release candidate a7a1749e3e50a42e0984ed3937a20a76ffd53f38c8572a0bbb2c894e06758efd fully accepted locally (integrity, unit, qa-vite 228/228, cross-browser 32/32); awaiting authorized push/merge/deploy. Production remains on 5f83cf72 until then.

## 2026-12-24 third and fourth sandbox session updates

- CAT-05 complete (commit bad97e4): /hire positioning lead and Live products section (five flagship cards on their primary domains with unauthenticated-scope note, bilingual); case pages derive the repository review date from each review record instead of a hardcoded date.
- CAT-01: public mapping exhausted — full public-repo inventory (45 repos) contains no unambiguous public match for any of the 19 mapping-pending projects; completion requires authorized private-repo access or owner confirmation. No status upgraded without inspection.
- OPS-01 snapshot re-probed: 30/30 documented links HTTP 200 including all five primary domains and every provenance capture URL; advertised states unchanged pending owner review.
- Media sourcing integrity verified for all 21 provenance pairs: every capture originates from its own project's documented primary URL; none from secondary links.
- Bilingual review PASS with full coverage (docs/BILINGUAL_REVIEW_20261224.md): 54/54 projects and 19/19 articles checked programmatically (coverage, field parity, string quality, date consistency, terminology) and read manually; zero content changes required; Arabic evidence statements preserve the same honesty boundaries as English.
- Visual UX walkthrough PASS (docs/UX_WALKTHROUGH_20261224.md): /hire positioning, Live products cards, IAI evidence pair and Arabic RTL variants inspected visually on the release candidate; two minor cosmetic observations recorded (domain-pill mid-word wrapping; RTL-mirrored logo mark), no defects. Does not replace UX-02C/02D/UX-03 physical/human gates.
- Release candidate advanced to e88bac060902a75156cefe1b9ced6c3501c41b239dd4484c205d7226811d8f9c (content tip; docs-only commits after it rebuild byte-identically). Fully accepted locally: typecheck, integrity 54, unit 25/25, qa-vite 228/228, cross-browser 32/32. PR #45 change carried as bf76df6 and independently validated 96/96 across the three providers.
- Local Development is 8 commits ahead of origin/main, exported as patches plus a verified git bundle (apply-tested on a fresh clone: 7 patches as of the fourth session, refreshed after the fifth). Production re-verified read-only on every session: all three origins byte-identical at 5f83cf72, 36/36 exact comparisons. Push/merge/deploy blocked on credential rotation and authorized access (SEC-02/03); Mtton store-listing media needs an explicit owner decision under the primary-domain rule; personal-ai-assistant reciprocal cross-reference still blocked (repo not publicly readable).
