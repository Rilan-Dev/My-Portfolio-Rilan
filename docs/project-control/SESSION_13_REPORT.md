# Portfolio session 13 report — security recovery attempt, authorized-access discovery, permanent development workflow, preview enablement

Date: 2026-12-25 (thirteenth sandbox session). Working branch: local
`Development`, session-start HEAD `1fda9e5` (the brief's stated `5540e93`/19
was session 12's *starting* checkpoint; session 12 closed at `1fda9e5`/20 —
docs-only records, apply-tested both ways — and per the
never-restore-an-older-checkpoint rule this session works from the newer
verified state). Trusted main: `b84b2c7`. Candidate fingerprint:
`063847e3c9a52cb9fe20c685f6eee0300dc50b472f52ddaefce486a51d240438`
(reproduced exactly again this session). Production fingerprint:
`5f83cf72d29e5ec7cdfc753d43a1063edbf9cd1258350f8c80f0bd81593803ff`
(re-verified unchanged).

Session constraints honored: Development was NOT merged into main; no
production deployment or configuration change; no exposed credential used;
no suspicious code executed; no evidence deleted; no force-push.

## 1. Newly completed work during Session 13 only

1. **Checkpoint reconciliation** — advanced from the brief's `5540e93`/19 to
   the newer independently verified `1fda9e5`/20 (session-12 close); sandbox
   continuity confirmed (dependencies and browsers intact).
2. **Exhaustive authorized-access discovery** (§2 of the brief) — nine
   provider CLIs, config directories, token environment variables, SSH keys,
   credential helpers, MCP configurations, home-directory tooling and one
   anonymous push attempt all checked and documented (details below).
3. **Fresh full remote verification** — all refs byte-identical to sessions
   10/11/12; owner-activity detection negative; attacker-activity detection
   negative.
4. **Permanent development workflow implemented (P12, repository side)** —
   new `.github/workflows/development-regression.yml`: push-triggered on
   `Development` (+ manual dispatch), least privilege, and the two
   dependency-free guards (tracked-integrity 6/6; source-security 5/5)
   running **before `npm ci`**, then the full build chain, release-manifest
   and fingerprint verification, browser QA including WebKit, and artifact
   upload. Validated locally step-by-step; activates on the first
   Development push after containment. No existing workflow modified.
5. **Preview-verification enablement confirmed and exercised (P11)** —
   `scripts/verify-release.mjs <url>` byte-verifies any HTTPS origin against
   the exact fingerprint (usable unchanged for all three providers' preview
   URLs); both browser suites accept `QA_BASE`. Cross-browser QA was run
   against the **built candidate served over HTTP** (local preview
   simulation): 32/32 — the candidate is now tested, not only production.
6. **Provider preview configs verified branch-agnostic** — `vercel.json`,
   `firebase.json`, `wrangler.jsonc` require no changes for Development
   previews; only authorization is missing.
7. **UX-03 independent human review protocol** —
   `docs/UX03_HUMAN_REVIEW_PROTOCOL.md` created (prerequisites, 11-item
   reviewer checklist, evidence requirements, recording procedure).
8. **Full fresh regression re-run** — all gates green, fingerprint unchanged
   (table in §11).
9. Documentation: incident record §12, NEXT_ACTION thirteenth-session entry,
   IMPLEMENTATION_PLAN session-13 update, this report; export refreshed to
   21 patches + bundle, apply-tested both paths.

## 2. Security incident containment status

**ACTIVE and UNCONTAINED (repository side). Production UNAFFECTED.**

Fresh `git ls-remote` (all refs, compared byte-for-byte against the
session-12 snapshot): **identical** — `main` `b84b2c7`; PR #45 branch tip
`dd0beeb`; PR #46 branch tip `ea91793`; all 19 tainted branches at their
documented malicious tips; 45 branches total; no remote `Development`; no
new, renamed or deleted branches. The GitHub REST API was rate-limited from
this sandbox IP (Actions list unavailable), but branch-tip identity already
proves no pushes occurred. Zero owner actions and zero attacker actions
since the 2026-12-24 12:14 UTC force-push. The 10-point owner checklist
stands at **0 of 10 evidenced complete** (incident doc §11 item 6).

## 3. Credential rotation verification

**UNKNOWN — not anonymously verifiable, and using the exposed values is
forbidden.** No revocation evidence exists. All four chat-exposed
credentials must be treated as compromised until the owner confirms
rotation in the provider dashboards. The two evidence pastes remain
preserved intact (33,114 bytes each, identical hashes, never printed, never
used). This session's fresh access enumeration (below) additionally
confirms no credentials of any kind exist in this sandbox.

## 4. PR #45 and PR #46 disposition

- **PR #45: OPEN, unmerged, head `dd0beeb` (MALICIOUS — never merge).**
  Re-verified via authoritative git refs (`refs/pull/45/head` = `dd0beeb`;
  merge ref present). Required owner action unchanged: close without
  merging, or force-reset the branch to `460301d` after credential
  rotation. The legitimate change is preserved as patch 0001.
- **PR #46: OPEN, unmerged, head `ea91793` (safe).** Re-verified via git
  refs. Its single-file removal of `.vscode/tasks.json` remains valid; the
  Development candidate carries the same removal plus the
  `task.allowAutomaticTasks` arming flag removal plus the negative-tested
  guard suite (patches 0013/0014). Per the preview-only constraint, PR #46
  was NOT merged this session; urgent main-side remediation remains a
  separate explicitly authorized owner action.

## 5. Contaminated branch remediation

**NONE performed — all 19 branches byte-unchanged; owner-side and pending**
(sandbox cannot delete or force-reset remote branches; anonymous push fails
with exit 128). No new contaminated branches appeared. Legitimate-content
recovery remains complete (patch 0001 + merged history).

## 6. GitHub Actions and Vercel audit findings

**No authorized log access exists in this sandbox** (no CLIs, no MCP, no
tokens; public API rate-limited). The session-11 run-level findings stand
unchanged and remain the best public evidence: Actions runs 51582767334 /
51582767365 failed at the pre-install integrity guard before `npm ci`
(payload never ran on GitHub runners); Vercel frontend deployment
`4jLLfnBaAMnCUa` invoked `node init` and failed ~16 s in (brief build-env
execution window — audit and rotate Vercel env vars/secrets); Cloudflare
Workers build failed (tainted worker never deployed); Vercel backend
success was a cache hit. Per the brief's caution: failed builds are NOT
treated as proof that malicious code never executed — step-level log review
remains an owner action. The December 4–16 historical-build review also
remains owner-side.

## 7. Development machine investigation

**Not possible from this sandbox** — no BridgeHead, CamoFox or other
authorized remote-execution endpoints are reachable (re-verified this
session; the sandbox platform's own tooling libraries are not project
access). The sandbox itself re-verified clean: stock git hooks only, no
`core.hooksPath`, safe global git config, no shell-startup tampering, no
token environment variables. Owner-side machine scans (Dec 4–10 build
window; editor-vector checkouts) remain required and are listed in §22.

## 8. Actual code changes and commit hashes (this session)

| Change | File(s) | Artifact impact |
| --- | --- | --- |
| Development branch regression workflow (push-triggered CI: guards before `npm ci`, build, fingerprint record, browser QA w/ WebKit, artifact upload; least privilege) | `.github/workflows/development-regression.yml` (new) | None — workflow files are not part of the built artifact; fingerprint reproduced exactly |
| UX-03 independent human review protocol | `docs/UX03_HUMAN_REVIEW_PROTOCOL.md` (new) | None (docs) |
| Incident record §12; session-13 control-doc entries; this report | `docs/SECURITY_INCIDENT_20261225.md`, `docs/project-control/NEXT_ACTION.md`, `docs/project-control/IMPLEMENTATION_PLAN.md`, `docs/project-control/SESSION_13_REPORT.md` | None (docs) |

Commit hash: recorded at commit time (single docs+workflow commit; series
becomes 21 commits ahead of `b84b2c7`).

## 9–10. Local and remote Development HEAD; synchronization

- **Local:** HEAD at this session's close = the new session-13 commit
  (parent `1fda9e5`); 21 commits ahead of `origin/main`; working tree clean
  apart from the known sandbox mode-drift artifact (content byte-identical,
  0 insertions/0 deletions).
- **Remote:** `Development` **does not exist** on GitHub. Publication
  attempted once this session: `git push origin Development` → `fatal:
  could not read Username for 'https://github.com'` (exit 128). **Local and
  remote are NOT synchronized** — blocked exclusively by the absence of
  authorized credentials (verified exhaustively, §2 of the brief) and by
  the security publication gate (containment incomplete). The export
  (21 patches + bundle, apply-tested both paths reproducing the exact tree)
  remains the sanctioned publication path.

## 11. Fresh regression results (all run this session)

| Gate | Result |
| --- | --- |
| Pre-install tracked-integrity guard (`tests/project-endpoints.test.mjs`) | **PASS 6/6** (dependency-free, runs before `npm ci` in the new workflow) |
| Pre-install source-security guard (`tests/source-security.test.mjs`) | **PASS 5/5** (dependency-free, runs before `npm ci` in the new workflow) |
| Unit tests (full suite) | **PASS 30/30** |
| Production build (typecheck; integrity 54 cases + 19 articles; vite + SSR; 180 prerendered routes / 170 indexable; SW) | **PASS** — fingerprint **reproduced exactly `063847e3…0438`** (no new fingerprint: the artifact did not change) |
| Local release manifest verification (`scripts/verify-release.mjs`) | **PASS** |
| qa-vite browser QA (serves the built candidate over HTTP) | **PASS 228/228** |
| Cross-browser QA **against the candidate preview** (`QA_BASE=http://127.0.0.1:18820`) | **PASS 32/32** |
| SEO / social metadata | **PASS 0 issues** (sitemap 170 URLs / 110 work entries; og:* 12/12) |
| Production parity (three providers) | **PASS 36/36** at `5f83cf72…` |
| Documented-links probe | **PASS 30/30 HTTP 200** (all five primary domains live) |
| Physical Android (UX-02C/02D) | NOT RUN — no physical device (unchanged owner gate) |

No guard was weakened; nothing needed weakening.

## 12. Remaining catalogue and media implementations

Unchanged from session 12 (all blocked on authorized access or owner
decisions, none fabricatable): CAT-01 19 private-repo mappings + empty and
unavailable repos + 33 deep assessments (needs authenticated private-repo
read or owner confirmation; public inventory exhausted in session 3, count
re-confirmed 45 in session 11); CAT-04 33 media pairs (27 case-only by
design — no live origin, capture would be fabrication; 5 need owner-side
origin restoration via OPS-01; Mtton store-page needs an owner decision);
personal-ai-assistant cross-reference (repo not publicly readable).

## 13. Physical Android acceptance

**NOT RUN — no physical Android device or authorized remote device access
exists in this sandbox** (UX-02C/02D remain owner gates). Desktop/mobile
automation is covered by qa-vite 228/228 (incl. responsive + axe-core) and
cross-browser 32/32 and is explicitly not a substitute.

## 14. Independent human review (UX-03)

**Protocol prepared this session** (`docs/UX03_HUMAN_REVIEW_PROTOCOL.md`:
prerequisites, 11-item checklist, evidence and recording procedure). The
review itself requires a human reviewer and the deployed preview
environment — both owner-side. Automated agent review does not satisfy this
gate and was not claimed as such.

## 15–17. Preview deployments (Vercel / Cloudflare / Firebase)

**NOT DEPLOYED — no authorized access exists in this sandbox** (verified
exhaustively; see §2 and the access-enumeration evidence). No preview URLs
or deployment IDs are claimed, invented, or inferred from local builds. All
three provider configurations were verified **branch-agnostic and
preview-ready without changes** (`vercel.json`: vite/npm ci/npm run
build/dist; `firebase.json`: hosting dist with headers; `wrangler.jsonc`:
assets dist). Exact owner commands once authorized:

- **Vercel (P02–P05):** push `Development` (the verified export) → the
  GitHub integration auto-builds a branch preview (production stays on
  `main`); get the URL from the dashboard/`vercel ls`; optionally
  `vercel alias set <preview-url> development` for a stable alias. Verify:
  `node scripts/verify-release.mjs https://<preview-url>` → must print
  `PASS … 063847e3… 12 files`.
- **Cloudflare (P07–P08):** Workers Builds previews the branch
  automatically once pushed, or `wrangler versions upload` (preview version,
  no traffic routed) from an authorized machine; verify the returned URL
  with `verify-release.mjs`.
- **Firebase (P09–P10):** `firebase hosting:channel:deploy development
  --expires 30d` → returns the channel URL; verify with
  `verify-release.mjs`. Do not deploy to the live channel.
- **Optional full runtime acceptance on any preview:** `QA_BASE=<preview-url>
  npm run qa` (228 checks) and `QA_BASE=<preview-url> node
  scripts/qa-cross-browser.cjs` (32 checks).

## 18. Preview runtime acceptance

**Local candidate-preview simulation completed** (the maximum executable
without deployment authorization): qa-vite 228/228 against the built
candidate served over HTTP; cross-browser 32/32 against the same local
preview (`QA_BASE`); local release manifest byte-verified. Real-preview
runtime acceptance executes with the commands in §15–17 immediately after
the owner deploys.

## 19. Current candidate fingerprint

`063847e3c9a52cb9fe20c685f6eee0300dc50b472f52ddaefce486a51d240438` —
reproduced exactly by a fresh full build this session (session-13 additions
are workflow/docs files, not part of the built artifact; per the
fingerprint rule no new fingerprint was generated).

## 20. Production unchanged verification

**VERIFIED UNCHANGED:** all three providers byte-identical at
`5f83cf72d29e5ec7cdfc753d43a1063edbf9cd1258350f8c80f0bd81593803ff` — 36/36
exact-byte SHA-256 comparisons this session; documented links 30/30 HTTP
200. No provider configuration was modified; nothing was deployed anywhere;
rollback remains inherent.

## 21. Remaining incomplete, partial, blocked and unverified

| Item | Status |
| --- | --- |
| Security containment (10-point owner checklist) | 0/10 evidenced; 3 verified incomplete; 7 unknown owner-side |
| Credential rotation (4 exposed) | Unknown — owner dashboards |
| PR #45 closure; PR #46 merge/apply | Owner-side (both verified open) |
| 19 tainted branch deletion/reset | Owner-side |
| Actions/Vercel/Cloudflare log audits + secret rotation (incl. `4jLLfnBaAMnCUa`, runs 51582767334/51582767365, Dec 4–16 builds) | Owner-side |
| Development machine persistence scans | Owner-side (no BridgeHead access) |
| Development publication + upstream tracking + branch protection | Owner-side (push exit 128 here; commands in §22) |
| Vercel / Cloudflare / Firebase previews | Owner-side (commands in §15–17) |
| Development CI activation | Ready — activates on first push (workflow added this session) |
| CAT-01 / CAT-04 / OPS-01 / Mtton / personal-ai-assistant | Blocked (authorized access / owner decisions) |
| UX-02C/02D physical Android; UX-03 human review | Owner gates (protocol prepared) |

## 22. Exact owner actions still required (in order)

1. Revoke/rotate the four exposed credentials; audit GitHub applications,
   PATs, deploy keys, webhooks; audit Vercel deployment `4jLLfnBaAMnCUa`
   and rotate Vercel build env vars/secrets; review Actions runs
   51582767334/51582767365, the Cloudflare build failure, and the Dec 4–16
   builds; scan development machines (hooks, SSH keys, persistence).
2. Close PR #45 without merging (legitimate change preserved as patch 0001).
3. Merge PR #46 (or take patches 0013/0014, which additionally remove the
   arming flag and dormant remnant and add the guard suite).
4. Delete or force-reset the 19 tainted branches (incident doc §3).
5. Publish Development from the verified export (after containment, from
   your authorized machine):
   `git fetch download/patches-20261224/development-bundle-20261224.bundle
   Development:Development && git push -u origin Development` (or
   `git am --keep-cr` with the 21 patches); re-run `git ls-remote origin`
   first and stop on any unexpected tip. The new development-regression
   workflow activates on that push (guards → build → fingerprint → QA).
6. Configure branch protection: require the development-regression checks
   on `Development`; keep `main` protected with existing checks; block
   force-pushes where supported.
7. Deploy the three previews (§15–17), verify each with
   `verify-release.mjs` expecting `063847e3…`, and run the optional
   `QA_BASE` runtime suites; then schedule the UX-03 human review using the
   prepared protocol and the physical Android acceptance (UX-02C/02D).

## 23. Final security, publication and preview readiness

- **Security: NO-GO** — incident active and uncontained; containment steps
  are exclusively owner-side (verified, not assumed).
- **GitHub publication: NO-GO** — authorized access verified absent in this
  sandbox (push exit 128); publication additionally gated on containment.
- **Preview deployment: NO-GO (owner-side execution)** — everything
  repository-side is ready: workflow, verifier targeting, QA_BASE runtime
  suites, branch-agnostic provider configs, UX-03 protocol.
- **Candidate: GO** — 21-commit series (this session adds the development
  workflow + protocol + records), regression-green, fingerprint
  `063847e3…` reproduced exactly, export apply-tested both paths.
- **Production: HOLD** — verified unchanged at `5f83cf72…` (36/36); keep
  unchanged until containment completes.

The session's definition-of-success bar — a securely published, synchronized
GitHub Development branch and a working provider preview — was **not**
reachable from this environment because authorized integrations verifiably
do not exist here; that conclusion is now backed by exhaustive enumerated
evidence rather than assumption, and every remaining step is reduced to
copy-paste owner commands above.
