# Portfolio continuation — 2026-12-16 (Dubai)

Canonical repository: Rilan-Dev/My-Portfolio-Rilan, main. This is a web/PWA portfolio, not a native Android/iOS app. Do not merge other projects' branches or build their APKs in this workspace.

## Current priority: trusted source recovery

- [x] Compare remote main with last verified local release ef7b10a782a3a754ff382682ef2f98fcb378cfbc: remote rewritten to 1a4a43cf51a79dfed9fdb65a190c7f7d8e9cf715; eight changed paths. Local checkout clean. Firebase run 49092525997 failed pre-install guard; dependency install/build/publish skipped. Vercel frontend reported failure. All three prior public directory endpoints returned 200.
- [ ] Restore reviewed tree via a non-destructive reconciliation PR, preserve both histories, verify exact source delta and CI before synchronizing server.
- [ ] Verify new production assets and HTML on each hosting provider. Never run suspect builds.
- [ ] Establish independent incident scope, review audit/deployment logs, revoke/rotate potentially exposed credentials with provider-specific validation, review branch permissions/rules and old refs. A passing build is not incident clearance.
- [ ] Reconcile draft analytics integrations against restored main; don't merge stale source or enable unconsented telemetry. Existing privacy implementation must remain authoritative.

## Implementation plan

See [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). Historical project audit: [PROJECT_DIRECTORY_AUDIT_20261210.md](../PROJECT_DIRECTORY_AUDIT_20261210.md). Portfolio evidence and Nexa mobile implementation are separate workstreams; the latter has its own project-control gate.

## Acceptance rules

Only claim PASS with recorded command/result against exact revision or live deployment. Keep main authoritative; preserve divergent refs until reviewed. Do not overwrite dirty checkouts, force-update branches, start unrelated containers, publish credentials/private links, or run unreviewed bootstrap scripts. Static hosting has no Docker Compose file. For browser QA adopt existing tabs in place; use isolated noninteractive tests when no relevant tab exists.
