# Portfolio continuation — 2026-12-16 (Dubai)

Canonical repository: Rilan-Dev/My-Portfolio-Rilan, main. This is a web/PWA portfolio, not a native Android/iOS app. Do not merge other projects' branches or build their APKs in this workspace.

## Current priority: trusted source recovery

- [x] Compare remote main with last verified local release ef7b10a782a3a754ff382682ef2f98fcb378cfbc: remote rewritten to 1a4a43cf51a79dfed9fdb65a190c7f7d8e9cf715; eight changed paths. Local checkout clean. Firebase run 49092525997 failed pre-install guard; dependency install/build/publish skipped. Vercel frontend reported failure. All three prior public directory endpoints returned 200.
- [x] PR #35 merged 8919e9ee9497efef900a1cb9476bbb0034e32345, both histories preserved. Exact candidate differed from prior verified tree only in two docs and one expanded test; pre-install 5/5, unit 23/23, browser 219/219, GitHub browser CI and Firebase preview passed. AlmaLinux fast-forward and exact postmerge build passed.
- [x] Firebase production run 49789533024 and both Vercel statuses success; Cloudflare, Firebase and Vercel directory HTML contains project-sort, all nine selected JS/CSS comparisons match the local build. Cloudflare commit-specific deployment provenance not separately established. Never run suspect builds.
- [ ] Establish independent incident scope, review audit/deployment logs, revoke/rotate potentially exposed credentials with provider-specific validation, review branch permissions/rules and old refs. A passing build is not incident clearance.
- [x] Closed stale draft PRs #33 and #34 without merging after inspecting their root-level integration and current consent implementation; branches retained. Future telemetry change requires consent and exact-source review.

## Implementation plan

See [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). Historical project audit: [PROJECT_DIRECTORY_AUDIT_20261210.md](../PROJECT_DIRECTORY_AUDIT_20261210.md). Portfolio evidence and Nexa mobile implementation are separate workstreams; the latter has its own project-control gate.

## Acceptance rules

Only claim PASS with recorded command/result against exact revision or live deployment. Keep main authoritative; preserve divergent refs until reviewed. Do not overwrite dirty checkouts, force-update branches, start unrelated containers, publish credentials/private links, or run unreviewed bootstrap scripts. Static hosting has no Docker Compose file. For browser QA adopt existing tabs in place; use isolated noninteractive tests when no relevant tab exists.

## Latest handoff and gates

- Branch-tip static screening: 34 refs fetched without checkout/execution, 14 flagged before recovery. This was a targeted indicator check, not a complete history or dependency audit. No rulesets returned; branch-protection read denied. Keep historical refs preserved and do not merge blindly.
- CamoFox existing Firebase homepage showed native WebGL animated and no positive overflow before recovery; tab disappeared on postmerge refresh. Session released without closing user tabs. Local and CI browser QA passed; physical device testing and independent human UX review remain open.
- Next action: independently resolve incident scope and provider credentials/branch protection; then audit source inventory and collect genuine public captures/recordings. Restore unavailable application origins only after separate dependency and ownership checks. No native portfolio APK exists in the verified project.

## Hosting parity follow-up — 2026-12-16

- Baseline: Firebase workflow 49790259790 passed; Vercel production READY for ad5294f. All nine root/directory/Arabic GET checks returned HTTP 200. Firebase served sw.js with max-age=3600, unlike the other providers. Release provenance needed a cross-host artifact check.
- Added deterministic build release manifest, verifier, fresh service-worker/release cache policy and regression test. Acceptance requires new production release.json and matching tracked build artifacts on all three hosts; provider status alone is insufficient.
