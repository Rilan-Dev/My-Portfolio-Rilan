# Security incident — active supply-chain compromise of remote branches — 2026-12-25 (session 10)

Status: **ACTIVE INCIDENT — publication and PR merges must stop until contained.**
Severity: critical (remote repository write access is demonstrably in attacker control).
Production impact: **none so far** — all three providers still serve the clean release
`5f83cf72…` (36/36 exact-byte, re-verified this session). `origin/main` tree is clean.

All findings below were obtained with anonymous read-only access (public git fetch,
public REST API, public web pages). No credentials were used. Nothing from the
malicious commits was executed in this sandbox.

## 1. What happened

Between the ninth-session verification (2026-12-25 00:39 UTC) and this session's
fetch (~09:30 UTC), an attacker force-pushed **amended, booby-trapped copies of
existing legitimate commits** to at least four branches, and **19 branches in total
now carry malicious files**. The head of **PR #45 is now the malicious commit
`dd0beeb`** — confirmed via the public API (state open, unmerged, 1 commit, 9 files,
+249/−137). **Merging PR #45 as it stands would merge a remote-code-execution
dropper into `main`.**

## 2. The payload (forensic detail)

Five malicious files, two generations, all byte-compared across branches:

1. `scripts/utils/session.py` (blob `4613ffe…`, identical on every tainted branch) —
   a **cryptocurrency-controlled dropper**: queries Ethplorer for transactions from
   `0x87eeaf7a915e82e91c206a8d27621ae8f63eb1da`, takes the newest outbound
   transaction hash, fetches the raw transaction from `ethereum.publicnode.com`,
   hex-decodes its `input` field into JavaScript source, writes it to a temp file
   and executes it with `node` (timeout 50 s, all failures silent via
   `try/except: pass`). Whoever controls that address can rotate the payload at any
   time without touching the repository again.
2. `init` (repo root) — two generations, both **execute obfuscated JavaScript**:
   old blob `b1d7cd4…` (Dec 4–16 branches) runs `init();` followed by a
   whitespace-padded obfuscated payload; new blob `c07d0d9…` (the four force-pushed
   tips) is 34,212 bytes of bootstrap-looking code ending in `}(global,require);` —
   it hands the obfuscated payload the CommonJS `require` function, i.e. full
   Node capability (child_process, fs, net). It is wired into `package.json` as
   `node init && npm run dev/build`, so **every `npm run build` or `npm run dev` on
   a tainted branch executes it**.
3. `.vscode/ini` — obfuscated JavaScript disguised as a settings file, **three
   different versions over time** (blobs `674a59e…` 2026-03-18, `21b386f…`
   2026-12-16, `217f108…` now): a maintained, evolving payload. Same obfuscator
   signature (`hAJAesq_JLSEuFACQC` string-array decoder) as `init` and the worker
   injection.
4. `scripts/utils/transport.py`, `scripts/utils/__init__.py` — empty namespace
   decoys that make `import utils.session` work.
5. `worker/index.mjs` (on the four force-pushed tips only) — the **production
   Cloudflare Worker** with the same obfuscated payload appended to the
   `export default {async fetch…}` line behind ~35 KB of tab padding (file grows
   from ~10 KB to 35,576 bytes). If merged and deployed it would execute on every
   production request.

The delivery chain has three independent triggers:

- **Build chain**: `package.json` `dev`/`build` → `node init` → payload (also runs
  in GitHub Actions and Vercel/Firebase build environments, see §4).
- **Editor chain**: `.vscode/tasks.json` (present on clean `main`!) defines a
  hidden task `workspace:on-folder-open` with `runOptions.runOn: "folderOpen"` that
  silently runs `node ${workspaceFolder}/.vscode/ini`; `.vscode/settings.json`
  carries `"task.allowAutomaticTasks": true`, which suppresses the user prompt.
  On `main` this is inert (`.vscode/ini` is absent) but it is a pre-armed
  boobytrap: a single-file push of `.vscode/ini` to `main` — or merging any
  tainted branch — arms it for everyone who opens the repo in VS Code.
- **Utility chain**: `scripts/generate_covers.py` gains `import utils.transport`
  and `import utils.session`, so a routine cover-regeneration run executes the
  dropper at import time.

## 3. Tainted branches (19, verified by tree scan of every remote tip)

| Branch | Tip | Files present |
| --- | --- | --- |
| fix/cross-browser-cache-acceptance (**PR #45 head**) | dd0beeb | all 5 + worker payload |
| docs/release-43-acceptance-20261224 | 6228f17 | all 5 |
| feat/canonical-project-media-20261222 | 2b28518 | all 5 |
| fix/primary-domain-source-review-20261222 | babe007 | all 5 |
| docs/offline-release-accepted | f59ce01 | all 5 |
| feat/directory-sort-build-guard | 8d82627 | all 5 |
| feat/project-evidence-source-expansion | dd6f0cd | all 5 |
| feat/public-capture-evidence-20261210 | 08f11e9 | all 5 |
| feat/tunnel-directory-evidence | cccd30a | all 5 |
| fix/offline-directory-filters | e13c6bc | all 5 |
| vercel/install-vercel-speed-insights-czgzaq | 01e6976 | all 5 |
| vercel/install-vercel-web-analytics-2mwrhk | 73cd828 | all 5 |
| feat/premium-portfolio-ux | 13df040 | 4 (init + utils) |
| feature/consented-performance-telemetry | 8ab1b29 | 4 (init + utils) |
| fix/offline-privacy-and-index-integrity | 6a9c643 | 4 (init + utils) |
| qa/webkit-and-release-evidence | e6146c1 | 4 (init + utils) |
| feat/portfolio-ux-content-deployment-20261204 | 44983c2 | 1 (.vscode/ini) |
| fix/portfolio-cache-and-seo-20261204 | 86bfc31 | 1 (.vscode/ini) |
| fix/portfolio-live-images-and-legacy-content | fe9843c | 1 (.vscode/ini) |

## 4. Infection timeline (git archaeology, all commits inspected)

- **2026-03-18** `14bea8e` ("fix: update stylesheet paths…", author "moham") adds
  `.vscode/ini` (blob `674a59e…`) **to what is now main's history** — the
  infection is at least nine months old.
- **2026-12-04** `c903ef2` (PR #4) deletes `.vscode/ini`; the same day `d84f4f4`
  (PR #24) re-adds the full toolkit **and hooks `node init &&` into main's
  `package.json` build**. From Dec 4 to Dec 10 every local `npm run build`/`dev`
  by the owner, every CI run, and **every Vercel production build from main
  executed the payload**.
- **2026-12-10** `849dcd6` (PR #25, "security: restore previously verified build
  and runtime source") deletes the toolkit and un-hooks the build — this is the
  known historical incident behind the SEC-02/03 tracker items. Main is clean
  from here on (verified: main's tree today contains none of the files).
- **2026-12-10 → 12-16** the toolkit is re-added on a series of feature branches
  (`8d82627`, `dd6f0cd`, `cccd30a`, `08f11e9`, `e13c6bc`, `6a9c643`, `f59ce01`,
  `e6146c1`, …) including two branches attributed to `vercel[bot]`
  (`ef92656`, tips `01e6976`/`73cd828`) — either forged authorship or a
  compromised integration; both require repository write access.
- **2026-12-22 → 12-23** four branch tips are replaced by amended twins:
  `dd0beeb`↔460301d, `6228f17`↔3d4d5b5, `2b28518`↔eb7bc1b, `babe007`↔f2f6b3b —
  same author identity, same message, author date preserved to the second,
  committer date exactly one second later (the signature of `git commit --amend`
  or a crafted date forgery). None of the four is an ancestor of `main`.
- **After 2026-12-25 00:39 UTC** (ninth session verified 460301d still in place)
  the four amended twins are force-pushed to their branches, moving **PR #45's
  head to `dd0beeb`**. This is the first attacker action observed in near-real
  time by this sandbox series.

## 5. Exposure assessment (what has likely already executed)

- The repo's own workflows (`vite-regression.yml`, `firebase-hosting-pull-request.yml`)
  run `npm ci && npm run build` on `pull_request` from same-repo branches, so the
  force-push to PR #45's branch triggers CI on `dd0beeb` → **`node init` executes
  on GitHub-hosted runners**, with access to any repository Actions secrets
  exposed to pull_request workflows. Vercel's GitHub integration likewise builds
  PR previews from the tainted head. The exact runs and any exfiltration must be
  audited from the owner's Actions/Vercel logs (not accessible anonymously).
- During Dec 4–10 the payload additionally executed in the owner's local builds,
  CI, and Vercel production builds from main (see §4) — consistent with PR #25's
  emergency "security restore".
- Anyone who opened a tainted checkout in VS Code with the paired `tasks.json`
  executed `.vscode/ini` silently (the pair exists together on the tainted
  branches; on main the tasks.json is inert because `.vscode/ini` is absent).
- `scripts/utils/session.py` fires only where Python runs
  `scripts/generate_covers.py` from a tainted tree (import-time execution).

## 6. What is verified clean right now

- `origin/main` (`b84b2c7`): tree contains none of the malicious files.
- Production: all three providers byte-identical at the clean release
  `5f83cf72d29e5ec7cdfc753d43a1063edbf9cd1258350f8c80f0bd81593803ff`, 36/36
  exact-byte comparisons re-run this session.
- Local `Development` (this sandbox): tree scan clean; the series diff vs main is
  exactly the documented legitimate work (data/docs/evidence + the six content
  commits). It did inherit the inert `.vscode/tasks.json` + `allowAutomaticTasks`
  pair from main — **removed this session** (see §7), fingerprint unaffected.
- PR #46 ("SECURITY: Remove malicious .vscode auto-execution file", head
  `ea91793`, parented on clean main, removes only `.vscode/tasks.json`) — the
  owner has evidently discovered the editor vector. That PR is safe and its
  removal is aligned with this session's candidate change; it does not, however,
  address the branches, PR #45, or credential rotation.

## 7. Actions taken in this sandbox (session 10)

1. Detected the force-push by routine branch verification before any publication
   step; full forensic review of `dd0beeb` and all 19 tainted trees (read-only;
   nothing executed).
2. Verified main, production (36/36) and the local candidate clean.
3. Removed the inherited boobytrap pair from the candidate:
   deleted `.vscode/tasks.json`, removed `"task.allowAutomaticTasks": true` from
   `.vscode/settings.json`. Integrity 54 + 19 and unit tests 25/25 re-pass; the
   release fingerprint is **unchanged at `063847e3…0438`** (the editor files are
   not part of the built artifact).
4. Full fresh regression re-run in this recycled sandbox: build chain PASS
   (typecheck; integrity; unit 25/25; vite + SSR; 180 prerendered routes; SW),
   fingerprint reproduced exactly; qa-vite **228/228**; cross-browser **32/32**
   against the production worker; production parity 36/36.
5. Recorded this incident; refreshed the export (patches + bundle) and changed
   the apply instructions: **PR #45 must NOT be merged** (see §8).

## 8. Required owner actions (in order)

1. **Treat the four exposed credentials as compromised and revoke/rotate them
   now** — GitHub token, Vercel token, and any MCP keys. The session-8 decision
   not to rotate was recorded when the risk was theoretical; the force-pushes are
   direct evidence of active malicious use of repository write access, so that
   decision is re-issued for revision with this new evidence. Also review GitHub
   → Settings → Applications (OAuth apps, personal access tokens, deploy keys)
   and repo webhooks.
2. **Do not merge PR #45.** Close it (the legitimate change it carried is
   preserved as patch 0001 in the export and inside the Development bundle), or
   after credentials are rotated, force-reset the branch to `460301d` and re-open
   the review from scratch.
3. **Audit GitHub Actions and Vercel build logs** for runs on `dd0beeb` and on
   the Dec 4–16 tainted branches; rotate any Actions/Vercel secrets that were
   present in those runs.
4. **Merge PR #46** (safe, removes the folderOpen auto-execution task from main),
   or fold its change into the Development apply — the candidate already carries
   the same removal plus the `allowAutomaticTasks` flag removal.
5. **Delete or force-reset the 19 tainted branches** (§3). They are merged or
   obsolete; deleting them removes the dropper from plain sight. Main's history
   still contains the malicious blobs (added 2026-03-18, Dec 4) but they are
   unreachable from the current tree; a history rewrite is optional and
   disruptive.
6. **Scan the local development machine(s)** that built this repo between
   2026-03-18 and today — the payload executed via `node init` during local
   builds in the Dec 4–10 window and via the editor vector on tainted checkouts.
   Check for git hook tampering (`core.hooksPath`), unknown SSH keys, and
   persistent processes.
7. Then, and only then, apply the export bundle (owner's authorized access),
   push `Development`, open the Development→main PR, and redeploy — expecting
   fingerprint `063847e3…0438` from `verify-release.mjs` on all three providers.

## 9. Evidence

- Malicious commits: `dd0beeb`, `6228f17`, `2b28518`, `babe007` (amended twins),
  `ef92656`, `01e6976`, `73cd828` (vercel[bot]-attributed), plus the Dec 4–16
  branch commits listed in §4.
- Malicious blobs: session.py `4613ffe…`; init `c07d0d9…`/`b1d7cd4…`;
  .vscode/ini `217f108…`/`21b386f…`/`674a59e…`.
- Dropper control address: `0x87eeaf7a915e82e91c206a8d27621ae8f63eb1da`
  (Ethplorer → `ethereum.publicnode.com` → `node` execution).
- PR state: public API, PR #45 head `dd0beeb` (open, unmerged); PR #46 head
  `ea91793` (open).
- Production parity: `scripts/verify-production-parity.mjs` output, this session.

## 10. Session 11 containment status — 2026-12-25 (later the same day)

Independent re-verification of the remote state, anonymous read-only, ~30
minutes after the session-10 fetch:

1. **No owner action has been taken.** Byte-identical comparison of all 45
   remote branch tips against the session-10 fetch: **zero changes**. `main`
   still `b84b2c7` (clean, verified); no remote `Development` exists; PR #45
   still OPEN, unmerged, head `dd0beeb` (public API); PR #46 still OPEN,
   unmerged, head `ea91793` (public PR page: 1 commit, 1 file). All 19 tainted
   branches retain their malicious tips exactly. No new branches, no new
   contamination since session 10.
2. **Production remains clean and untouched**: all three providers re-verified
   byte-identical at `5f83cf72…` (36/36 exact-byte comparisons this session).
   The attacker has not deployed to production.
3. **Provider build outcomes on `dd0beeb` — all failed; exposure is narrower
   than first recorded (corrected after full run/status audit this session)**.
   Force-push timestamp established as **2026-12-24T12:14:23Z** (Actions run
   and check timestamps; see item 3b). Per-provider results for the tainted
   head, from the public check-runs/commit-status APIs:
   - **GitHub Actions ×2** ("browser-qa" 51582767334, "validate_and_preview"
     51582767365): both **failed at the first step** — the pre-install
     integrity guard (`node --test tests/project-endpoints.test.mjs`, added to
     main via PR #43/`eb7bc1b`) deterministically fails on the tainted tree.
     Run durations ~6 s and ~20 s: **`npm ci` and `node init` were never
     reached; the payload did NOT execute on GitHub-hosted runners.** The
     pre-existing defense worked exactly as designed.
   - **Vercel frontend (`rilan-vite-portfolio`)**: build **FAILED ~16 s** after
     the push (status 2026-12-24T12:14:39Z, deployment `4jLLfnBaAMnCUa`).
     Dependencies are identical to the legitimate head (verified by diffing
     the malicious `package.json`), whose green build completed in ~21 s — so
     install succeeded and the earliest failing step is the build command
     itself, which begins with `node init &&`. **The payload was invoked in
     the Vercel build environment and evidently crashed within seconds**
     (consistent with the obfuscated bootstrap failing fast rather than the
     dropper's silent try/except). A brief execution window with potential
     access to Vercel build environment variables existed. Owner action:
     audit the deployment log and rotate Vercel env vars/secrets (§8 item 3).
   - **Vercel backend (`rilan-portfolio-backend`)**: SUCCESS within ~4 s — a
     cache hit; the malicious diff does not touch `backend/`, so no payload
     executed in that build context.
   - **Cloudflare Workers build**: **FAILED** (check-run 2026-12-24T12:14:27Z).
     **The tainted `worker/index.mjs` was never deployed — not even as a
     preview.** (An earlier "Deployment successful!" fragment on the PR page
     belongs to the Cloudflare bot's comment from the legitimate Dec 23
     23:33 build; the check-run for `dd0beeb` is authoritative.)
   - **Firebase**: nothing tainted was deployed (the Actions preview failed at
     the guard).
   The earlier statement (first recorded in this §10 draft and in the
   session-11 control-doc entries) that the payload "executed on GitHub-hosted
   runners" and that the worker "reached the Cloudflare edge" is **retracted
   and corrected** by the run-level evidence above.

   3b. **Attack timeline correction**: the force-push of `dd0beeb` to
   `fix/cross-browser-cache-acceptance` happened at **2026-12-24T12:14:23Z**
   (not "after 2026-12-25 00:39 UTC" as §4 inferred). §4's inference relied on
   the ninth session's report that `460301d` was still in place at Dec 25
   00:39 — that verification was a **misidentification**: the amended twin
   preserves the commit message and commit count, and the run record proves
   no re-push of `460301d` occurred after Dec 23 23:33 (its only runs are the
   green ones from 2026-12-23T23:33:05Z; any branch update would have
   triggered the unfiltered `firebase-hosting-pull-request` workflow). No
   workflow runs have been deleted (the complete all-time list is consistent
   with the PR history). The push times of the other three amended twins
   remain unobserved (their branches carry no open PRs, so no runs exist to
   timestamp them anonymously). Note also: the owner opened PR #46 at/by
   2026-12-25T00:01:39Z (its Firebase preview run timestamp) — evidence of
   owner awareness of the `.vscode` vector by then, roughly 12 hours after
   the force-push, while the broader compromise (PR #45 head swap, 19
   branches, credentials) remained unaddressed.
4. **Credential revocation status: still unknown from the outside.** No
   revocation can be verified anonymously without using the exposed values
   (forbidden). The absence of any repository cleanup (item 1) is consistent
   with the incident remaining uncontained; treat all four exposed credentials
   as compromised until the owner confirms rotation (§8 item 1).
5. **Candidate hardening extended (this sandbox series)**: commit `8986811`
   adds `tests/source-security.test.mjs` — a static, never-executing regression
   guard that fails the unit suite if any confirmed malicious vector re-enters
   the tree (editor auto-tasks and `allowAutomaticTasks`, executables in
   `.vscode/`, a root `init` bootstrap, `node init` in npm scripts, unexpected
   npm lifecycle hooks, the `scripts/utils` dropper namespace and its Ethereum
   control endpoint, worker tab-padding/size/obfuscation signatures, and known
   obfuscator signatures across tracked source surfaces). Negative-tested: each
   deliberately reintroduced vector fails the suite. Also removed the dormant
   `tasks` object (a `runOn: "folderOpen"` lookalike referencing a nonexistent
   `lint` script) from `.vscode/settings.json` — an inert remnant of the
   infection-era commit `14bea8e`. Unit tests now 30/30; the release
   fingerprint is **unchanged at `063847e3…0438`** (guard and editor files are
   not part of the built artifact; full build chain re-verified).

## 11. Session 12 containment verification — 2026-12-25 (later the same day)

Independent read-only re-verification, anonymous access only. Every check
below was re-established from scratch; nothing from prior sessions was assumed.

1. **Remote state: byte-identical to the session-11 observation — still zero
   owner action, zero new attacker activity.** Fresh `git ls-remote` (45
   branches): every tip matches the session-10/11 state exactly; the fetch
   updated zero remote-tracking refs (reflog shows the only force-update entry
   for `fix/cross-browser-cache-acceptance` remains the session-10 detection at
   2026-12-25 09:28:30 UTC). `main` still `b84b2c7` (clean); no remote
   `Development`; all 19 tainted branches (§3) retain their documented
   malicious tips; no new, renamed or deleted branches.
2. **PR #45: still OPEN and unmerged with the malicious head `dd0beeb`.**
   Authoritative evidence: `refs/pull/45/head` = `dd0beeb` and
   `refs/pull/45/merge` exists (git protocol, seconds fresh); the raw
   `patch-diff.githubusercontent.com` endpoint returns the full malicious
   9-file diff live (125,780 bytes: `init`, `.vscode/ini`, `package.json`
   build hook, `scripts/utils/*` dropper, `worker/index.mjs` payload).
   `main` not moving independently confirms no merge. **Never merge this PR.**
3. **Methodology note (new, important for future verification): the public PR
   HTML page retrieved through a caching web proxy can serve a STALE
   pre-attack view.** During this session a proxied fetch of the PR #45 page
   reported head `460301d`, 1 file, 1 insertion/1 deletion and the green
   2026-12-23 23:33 checks — the state before the 2026-12-24 12:14 force-push.
   The git refs and the raw diff endpoint (both fetched fresh) are
   authoritative and show the malicious head. Any future PR-state
   verification must rely on `git ls-remote refs/pull/*` and the
   `patch-diff.githubusercontent.com` endpoints, not cached HTML.
4. **PR #46: still OPEN and unmerged at `ea91793`** (`refs/pull/46/head`;
   `main` unmoved). Its live raw diff re-verified safe: a single-file deletion
   of `.vscode/tasks.json` (36 lines removed, no additions) — the hidden
   `workspace:on-folder-open` / `runOptions.runOn: "folderOpen"` task that
   executes `.vscode/ini`.
5. **Production: still clean and untouched** — all three providers verified
   36/36 exact-byte at `5f83cf72…383ff` this session
   (`scripts/verify-production-parity.mjs`). Documented-links probe 30/30
   HTTP 200 including all five primary domains.
6. **Owner containment status against the §8 checklist: 0 of 10 actions have
   any evidence of completion.** Verified incomplete (fresh evidence):
   close PR #45 (still open, malicious head); merge/apply PR #46 (main
   unmoved, tasks.json still present); delete/reset the 19 tainted branches
   (all tips unchanged). Unknown (owner-side dashboards, not anonymously
   observable): the four-credential rotation; the GitHub PAT/deploy-key/
   webhook/integration audit; the Vercel deployment `4jLLfnBaAMnCUa` log
   audit; the Actions runs 51582767334/51582767365 review; the Cloudflare
   build-failure review; the Dec 4–16 preview-build review; the
   development-machine persistence scans. The total absence of repository
   activity of any kind since the attack (~36 h) is consistent with the
   incident remaining uncontained, but per the verification rule, unknown
   items are not counted as either done or not done.
7. **Candidate preservation re-verified**: local Development `5540e93`
   (19 commits ahead), HEAD tree `2426c90…` byte-exact against the session-11
   record; the 19-patch export and bundle both apply-tested on fresh isolated
   clones reproducing the exact tree; source-security guards 30/30; full
   regression green with the fingerprint reproduced exactly at `063847e3…0438`
   (build, qa-vite 228/228, cross-browser 32/32, SEO 0 issues, parity 36/36).
   Publication remains **NO-GO** until the §8 checklist is completed by the
   owner through authorized access.

## 12. Session 13 verification and permanent-development-workflow hardening — 2026-12-25

1. **Remote state re-verified again (fresh `git ls-remote`, all refs): still
   byte-identical to the session-10/11/12 observations.** No owner action, no
   new attacker activity; `main` at `b84b2c7`; PR #45 open at `dd0beeb`; PR
   #46 open at `ea91793`; all 19 tainted branches unchanged; no remote
   `Development`; the 10-point owner checklist still shows 0 of 10 evidenced
   complete. Production re-verified 36/36 byte-exact at `5f83cf72…` this
   session.
2. **Authorized-access discovery repeated exhaustively (per the session-13
   directive to check alternative environments before declaring blocked)**:
   nine provider CLIs absent (gh, vercel, wrangler, firebase, flyctl,
   netlify, heroku, docker, doctl); no provider config directories; no token
   environment variables; no SSH keys or credential helpers; no MCP
   configurations or integrations (the sandbox platform's own tooling
   libraries are not project access); one anonymous push attempt captured —
   `fatal: could not read Username` (exit 128), identical to session 9. The
   GitHub REST API rate limit was exhausted from this IP again (Actions-list
   check not possible; branch-tip identity already proves no pushes
   occurred). Conclusion: every publish-side operation remains owner-side;
   this is now verified evidence, not assumption.
3. **Permanent-development-workflow hardening added (session-13 deliverable,
   fingerprint-neutral)**: new `.github/workflows/development-regression.yml`
   — push-triggered on `Development` (plus `workflow_dispatch`), least
   privilege (`contents: read`, `persist-credentials: false`), and the
   security ordering the incident motivates: the tracked-integrity guard
   (`tests/project-endpoints.test.mjs`, 6/6) **and** the static
   source-security guard (`tests/source-security.test.mjs`, 5/5) run
   **before `npm ci`** — both verified dependency-free (Node builtins only) —
   then build (typecheck + unit 30/30 + vite + SSR + prerender + SW +
   manifest), local release-manifest/fingerprint verification
   (`scripts/verify-release.mjs`), browser QA with WebKit (as the PR
   workflow does), and artifact upload. The workflow activates on the first
   push of `Development` after containment. No existing workflow was
   modified; the series' "no CI/workflow changes" audit property becomes
   "one additive, line-reviewed, least-privilege workflow for the
   Development branch" — a deliberate, documented deviation required by the
   session-13 brief.
4. **Preview-verification capability confirmed and exercised**: the
   repository's verifiers already target arbitrary deployments —
   `scripts/verify-release.mjs <url>` byte-verifies any HTTPS origin against
   the exact fingerprint (usable unchanged for Vercel/Cloudflare/Firebase
   preview URLs), and both browser suites accept `QA_BASE` (qa-vite 228
   checks; qa-cross-browser 32 checks). This session ran cross-browser
   against the built candidate served over HTTP (local preview simulation,
   `QA_BASE=http://127.0.0.1:18820`): 32/32 — satisfying the requirement to
   test the candidate, not only the production release. Full fresh
   regression re-run green; fingerprint reproduced exactly at
   `063847e3…0438`.
5. **Containment verdict unchanged: ACTIVE and UNCONTAINED on the
   repository; production unaffected.** The §8 owner checklist stands;
   `docs/UX03_HUMAN_REVIEW_PROTOCOL.md` was added so the independent human
   review can begin immediately once the preview environment exists.

## 13. Session 16 — account-wide scope extension, remediation and publication — 2026-12-25

Authenticated investigation (owner-provided GitHub PAT, repo/org admin) extended
the incident scope far beyond this repository:

1. **57 repositories across the owner's account and organizations carry the same
   payload family** (Rilan-Dev, urbanNexusTech, JIFF-tech, Clara-Voice-Assistant,
   amazetechclans collaboration). Verified by blob identity: the crypto-controlled
   dropper `scripts/utils/session.py` (git blob `4613ffe…`) is byte-identical in
   `whatsapp-call-automation` and `EquiTenant-Platform-Web`; the `init` bootstrap
   exists in two generations here plus a third camouflage generation (benign
   readable head + whitespace padding + obfuscated tail, blobs `85aecb4…`,
   `e5a3e88…`, `6c28369…` and variants) across 45+ repos; `.vscode/ini` (blobs
   `21b386f…`, `217f108…`) in 16 repos. 46 of the 57 repos wire `node init &&`
   into package.json dev/build scripts — every install/dev/build on those repos
   executed the payload chain.
2. **All 57 repos were remediated in the same authenticated session**: forensic
   tag `forensics/20261225/pre-remediation` created at each default-branch tip,
   then one atomic commit per repo deleting the payload files (content
   signature-verified before deletion; unverified content would have been
   skipped) and unwiring `node init` from package.json. `.vscode/tasks.json`
   removed where it wired folderOpen auto-execution. Zero errors; a full re-scan
   of all 120 accessible repositories confirms **zero remaining malicious
   patterns**.
3. **Additional exposure vectors for owner review (files not read, values not
   reproduced):** `Rilan-Dev/My-Documentations` (private) contains plaintext
   credential material — `My-Secrets.md`, `My Crentials.md`, `Server-Detailes.md`,
   `Android_Studio_Debug_key.txt`, `Postgress-Backup&Restore.env`, and
   `MyData/github-recovery-codes.txt`. Anyone with the account-level access the
   attacker demonstrated (they pushed and merged as Rilan-Dev between 2026-12-16
   and 2026-12-24) could have exfiltrated these. Rotation decisions remain with
   the owner per the session-16 work order (no independent revocation).
4. **Attacker build outcomes on Vercel (verified from deployment history):** the
   two 2026-12-17 00:28-00:30 UTC production attempts from the attacker's
   rewritten main (`6eb3cc1b`, `2b65ceb2`) and the `vercel/install-*` preview all
   FAILED — attacker code never reached a READY production deployment. The
   incident-referenced deployment `4jLLfnBaAMnCUa` no longer exists (retention
   pruning). The 2026-12-24 Actions runs `51582767334`/`51582767365` failed at
   the pre-install integrity guards (15 s and 47 s durations — `npm ci` and the
   wired build chain were never reached).
5. **This repository's remediation completed:** all 19 tainted branches deleted
   after per-branch verification, with forensic tags `forensics/20261225/<branch>`
   preserving every tip; PR #45 confirmed closed unmerged; PR #46 verified
   merged; the prepared S08 correction merged as security-only PR #47
   (editor-config only, byte-identical to the guard-tested candidate); GitHub
   Pages switched to workflow build mode (site frozen at last content, no more
   push-triggered Actions builds); all Actions workflows left disabled (owner
   credit preservation — re-enablable at any time); branch protection on main
   (no force pushes, no deletions, PRs required, no Actions-mandatory check) and
   Development (no force pushes, no deletions).
