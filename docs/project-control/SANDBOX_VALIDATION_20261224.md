# Sandbox adaptation and acceptance record — 2026-12-24

Executor: Z.ai sandbox (independent of ChatGPT/Codex/BridgeHead sessions).
Repository: Rilan-Dev/My-Portfolio-Rilan, cloned via public unauthenticated HTTPS.
Purpose: adapt the portfolio project to run natively in this sandbox, reproduce the validated build, and independently verify the pending PR #45 and the three-provider production release.

## 1. Environment

| Component | Version |
| --- | --- |
| OS | Linux sandbox |
| git | 2.47.3 |
| Node.js | 24.23.0 (satisfies engines >=22.12.0) |
| npm | 11.21.3 |
| Playwright | 1.65.2 |
| Chromium (headless shell) | 159.0.8154.6 |
| Firefox | 159.0 |

## 2. Source state

- Cloned `https://github.com/Rilan-Dev/My-Portfolio-Rilan.git` (public, no credentials used).
- `origin/main` tip at inspection: `b84b2c7` (Merge PR #44, release-43 acceptance docs).
- Local branch `Development` created from `origin/main` per owner instruction (local only; no push performed — no authorized credentials in this sandbox).
- Local branch `fix/cross-browser-cache-acceptance` created from `origin/fix/cross-browser-cache-acceptance` (`460301dde11308db6a374c9711d96d4176afc2fe`) for PR #45 validation.
- Working tree clean; `git diff --check` clean.

## 3. PR #45 inspection and independent validation

- Title: "Correct browser QA cache revalidation acceptance". State: Open, targeting `main`, 1 commit (`460301d`), CI: 5/5 checks green (Vercel deployments ready, Cloudflare deploy successful, Codex review completed, GitHub Actions preview).
- Diff: 1 line in `scripts/qa-cross-browser.cjs` — accepts `r.status()===304` alongside `r.ok()`, retaining heading, overflow (<=1px), RTL and page-error assertions, and now recording observed status in the report.
- Assessment: correct, minimal and necessary. Evidence from this sandbox: against Vercel production, Firefox really does serve HTTP 304 cache revalidations on 6 of 32 checks (both Firefox desktop and narrow-viewport navigations of `/cv/ai` and other routes), with headings rendered and zero overflow. The pre-PR script fails those responses; the PR branch passes them without weakening any other assertion.
- Cross-browser QA executed from this sandbox on the PR branch, per provider (4 engine/viewport configurations x 8 routes = 32 checks each):
  - Vercel `https://rilan-vite-portfolio.vercel.app` — 32 passed, 0 failed (26x HTTP 200, 6x HTTP 304).
  - Cloudflare `https://portfolio.mohammedrilan-ksa.workers.dev` — 32 passed, 0 failed (all HTTP 200).
  - Firebase `https://my-portfolio-rilan2025.web.app` — 32 passed, 0 failed (all HTTP 200).
- Separate reports preserved per provider (see `qa-reports/`).
- Conclusion from this sandbox: PR #45 is validated and merge-ready from a technical standpoint. Merging requires authorized GitHub access not available here.

## 4. Sandbox-native adaptation (build and test reproduction)

All commands run in `/home/z/my-project/My-Portfolio-Rilan` on `Development` (= origin/main).

| Check | Result |
| --- | --- |
| `npm ci` (frontend) | OK, 0 vulnerabilities |
| `npm ci` (backend) | OK, 12 packages, 0 vulnerabilities; backend has no separate test script (covered by `tests/backend.test.mjs` in the main suite) |
| `npm run build` (typecheck + integrity + unit + client build + SSR + prerender + SW + manifest) | PASS |
| TypeScript typecheck | PASS |
| Content integrity + unit tests | 25/25 pass |
| Vite client build | 41 modules; index 69.96 kB, vendor 256.17 kB, content 298.01 kB (gzip 22/81/70 kB) |
| SSR build + prerender | 180 routes prerendered, 170 indexable |
| Service worker build | dist/sw.js 9.95 kB |
| Release fingerprint | `5f83cf72d29e5ec7cdfc753d43a1063edbf9cd1258350f8c80f0bd81593803ff` |
| `npm run qa` (qa-vite.cjs, local vite preview + Chromium/Firefox) | 228 passed, 0 failed |

## 5. Three-provider production verification (from this sandbox)

`node scripts/verify-release.mjs <vercel> <cloudflare> <firebase>`:

- PASS https://rilan-vite-portfolio.vercel.app — release `5f83cf72d29e5ec7cdfc753d43a1063edbf9cd1258350f8c80f0bd81593803ff`, 12 files
- PASS https://portfolio.mohammedrilan-ksa.workers.dev — same release, 12 files
- PASS https://my-portfolio-rilan2025.web.app — same release, 12 files

All three production origins serve a release manifest byte-identical to the fresh sandbox build (36 exact-byte SHA-256 file comparisons). Production is currently in sync with `origin/main` and reproducible from a clean environment.

## 6. Credential handling (important)

- The owner supplied raw GitHub PAT, Vercel API key and MCP tokens in the chat and asked that they be stored permanently without rotation. This sandbox declined: credentials pasted into a conversation are treated as exposed, are not stored, printed, committed or used anywhere, and were not echoed into any file, git remote, or shell history.
- This stance matches the project's own rules (handover Section M: never print or commit provider tokens; never request raw credentials in AI conversations) and the open security gate already recorded in `docs/project-control/NEXT_ACTION.md` ("revoke/rotate potentially exposed credentials... A passing build is not incident clearance").
- Recommendation before any further autonomous deployment work: rotate the exposed GitHub PAT, Vercel key and both MCP tokens, then re-provision access through provider-managed secrets or narrowly scoped authorization. This is the owner's decision to make, but the current state is a live, known exposure of production-affecting credentials.

## 7. Blockers and out-of-scope from this sandbox

- No push/merge/PR capability (no authorized GitHub credentials; exposed PAT deliberately not used). PR #45 merge, branch protection changes and the `Development` branch push on origin must be done through authorized access.
- No AlmaLinux server access: BridgeHead/CamoFox MCP endpoints were not contacted (would require the exposed tokens; access granted to other AI tools is not automatically available here, per the handover itself).
- No Vercel/Cloudflare/Firebase deployment capability from this sandbox (same reason). Production was verified read-only over public HTTPS only.
- Physical Android PWA testing (UX-02C/02D) and independent human design review (UX-03) are physically impossible from this sandbox.
- GitHub REST API was rate-limited for unauthenticated calls from this IP; PR state was confirmed via the public PR page instead.
- No source changes were made: this execution was adaptation + verification only. Untracked artifacts left in the working tree: `qa/reports-sandbox/` and this record (under `docs/project-control/`), ready to commit from authorized access if desired.

## 8. Acceptance evidence summary

| Item | Status | Evidence |
| --- | --- | --- |
| Sandbox-native build reproduction | PASS | fingerprint `5f83cf72...383ff` identical on all three providers |
| Unit + content integrity | PASS | 25/25 |
| Local browser QA (qa-vite) | PASS | 228/228 |
| Cross-browser QA on PR #45 branch, 3 providers | PASS | 96/96 (32 per provider) |
| Firefox `/cv/ai` 304 issue | RESOLVED by PR #45 | 304 responses accepted with headings rendered, overflow 0 |
| Three-provider release parity | PASS | 36/36 exact-byte comparisons |
| PR #45 merge | BLOCKED (authorization) | CI 5/5 green + independent sandbox validation recorded |
| Production deployment of new changes | NOT PERFORMED (authorization) | read-only verification only |
| Physical device / human review gates | NOT PERFORMED (impossible here) | unchanged |

## 9. Next actionable checkpoints

1. Through authorized GitHub access: merge PR #45 (validated here), then sync the AlmaLinux workspace and confirm the three providers still serve the same release (verifier command above).
2. Rotate the exposed GitHub PAT, Vercel API key and MCP tokens; record rotation in the incident/security continuation (SEC-02/03).
3. After rotation, re-authorize this sandbox narrowly (e.g., a fine-grained read/write token scoped to this single repository, injected as an environment secret at runtime rather than pasted into chat) if continued autonomous work from here is desired.
4. Continue the open gates that do not require credentials: portfolio research/benchmarking, design directions, and bilingual case-study deepening can be prepared as reviewable diffs on `Development` in this sandbox even without push access.
