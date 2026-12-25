# Portfolio session 12 report — security containment verification & controlled recovery

Date: 2026-12-25 (twelfth sandbox session). Working branch: local `Development`,
HEAD `5540e93`, 19 commits ahead of `origin/main` (`b84b2c7`), HEAD tree
`2426c902109ef34a0263238d65d0276719abbff3`. Every prior-session observation in
this report's input brief was independently re-verified from scratch; nothing
was assumed. All checks below used anonymous, read-only access. No credentials
were used, no remote writes were performed, no suspicious code was executed,
and no evidence was deleted.

Authoritative incident record: `docs/SECURITY_INCIDENT_20261225.md` (§11 added
this session). Previous session report: `portfolio-session-11-2026-12-25.md`.

## 1. Current security incident status

**ACTIVE and UNCONTAINED (repository side). Production UNAFFECTED.**

Re-verified from scratch this session with fresh anonymous evidence:

- An attacker retains the ability to act on the repository (19 branches still
  carry the RCE dropper toolkit; PR #45's head is still the malicious amended
  commit `dd0beeb`), but **no new attacker activity and no owner activity of
  any kind have occurred since the 2026-12-24 12:14 UTC force-push** — all 45
  remote branch tips are byte-identical to the session-10/11 observations
  (fresh `git ls-remote`; the session-12 fetch updated zero remote-tracking
  refs; the reflog's only force-update entry remains session 10's detection at
  2026-12-25 09:28:30 UTC).
- `origin/main` remains clean at `b84b2c7` (malicious files unreachable from
  its tree; re-confirmed indirectly — `main` has not moved).
- No remote `Development` branch exists; the accepted 19-commit series remains
  local-plus-export only.

## 2. Independently verified remote state

| Item | Session-12 verification (fresh) | Result |
| --- | --- | --- |
| `origin/main` | `git ls-remote refs/heads/main` | `b84b2c7` — unchanged, clean |
| Remote `Development` | full ref listing | does not exist |
| Branch inventory | full `git ls-remote` | 45 branches — no new, renamed or deleted |
| All 45 branch tips | ls-remote vs session-10/11 state + zero-update fetch + reflog | byte-identical; no movement since session 10's detection |
| 19 tainted branches (incident doc §3) | per-branch tip comparison | all retain their documented malicious tips exactly |
| PR #45 | `refs/pull/45/head` = `dd0beeb`; `refs/pull/45/merge` present; live raw diff (125,780 bytes, 9 malicious files) | OPEN, unmerged, **malicious head — never merge** |
| PR #46 | `refs/pull/46/head` = `ea91793`; live raw diff = single-file deletion of `.vscode/tasks.json` (36 lines, no additions) | OPEN, unmerged, **re-verified safe** |
| New suspicious branches/commits | 45-tip byte comparison | none |

**Methodology finding (new, incident doc §11 item 3):** a caching web proxy
served a STALE pre-attack view of the PR #45 HTML page (reporting head
`460301d`, 1 file, green Dec-23 checks). The git refs and the
`patch-diff.githubusercontent.com` raw endpoint are authoritative and were
used for all determinations above. Future sessions must not trust proxied PR
HTML for security state.

## 3. Credential rotation status

**UNKNOWN — the four chat-exposed credentials (GitHub PAT, Vercel key, MCP
tokens) cannot be audited anonymously, and using them is forbidden.** No
revocation has been observed. The total absence of repository cleanup activity
is consistent with the incident remaining uncontained; all four credentials
must be treated as compromised until the owner confirms rotation in the
provider dashboards. The sandbox re-confirmed it holds no authorized access of
its own (see §9) and never touched the exposed values (both evidence pastes
preserved intact, 33,114 bytes each, identical SHA-256, never printed, never
used).

## 4. PR #45 and PR #46 status

- **PR #45** ("Correct browser QA cache revalidation acceptance"): **OPEN,
  unmerged, head `dd0beeb` — MALICIOUS. Never merge.** The live raw diff
  contains all nine malicious files (`init`, `.vscode/ini`, the `package.json`
  `node init &&` build hook, the `scripts/utils/session.py` crypto-controlled
  dropper with its decoy namespace, the import hooks in
  `scripts/generate_covers.py`, and the tab-padded obfuscated payload appended
  to `worker/index.mjs`). The legitimate one-line fix it originally carried
  (`460301d`) is preserved as patch 0001 in the export. Required owner action:
  close without merging (or, after credential rotation, force-reset the branch
  to `460301d` and re-review from scratch).
- **PR #46** ("SECURITY: Remove malicious .vscode auto-execution file"):
  **OPEN, unmerged, head `ea91793` — re-verified safe this session** (live raw
  diff: deletes only `.vscode/tasks.json`, the hidden
  `runOptions.runOn: "folderOpen"` task that executes `.vscode/ini`; 36 lines
  removed, nothing added; parented on clean `main`). The candidate series
  carries the same removal plus the `task.allowAutomaticTasks` arming-flag
  removal plus the negative-tested guard suite (patches 0013/0014).

## 5. Contaminated branch cleanup status

**NONE — owner-side and pending.** All 19 tainted branches (list: incident doc
§3) retain their malicious tips, byte-verified this session. No additional
contaminated branches have appeared. The sandbox cannot delete or force-reset
remote branches anonymously. Recovery of legitimate content is already
complete (every tainted branch's legitimate work is either merged into
main/history or preserved in the export series — notably patch 0001 for PR
#45's original change).

## 6. Development recovery readiness

**READY — preserved, revalidated and apply-tested; publication blocked.**

- Local series: `Development` at `5540e93`, 19 commits ahead of `b84b2c7`,
  HEAD tree `2426c90…` byte-exact against the session-11 record. The 313
  working-tree "modifications" at session start were pure sandbox-recycle mode
  drift (100644→100755, 0 insertions/0 deletions — the known artifact from
  sessions 9/10); content byte-identical throughout; handled locally without
  any repository change.
- Static series audit re-run: no CI/workflow/deploy/worker/package paths
  touched by the series; no secret patterns; no symlinks; no mode changes.
- Export revalidated: all 19 patches present; bundle verifies against
  prerequisite `b84b2c7` and contains `Development` at `5540e93`. Both apply
  paths re-tested on fresh isolated clones: the bundle reproduces `5540e93`
  exactly; `git am --keep-cr` × 19 applies cleanly and reproduces the identical
  tree `2426c90…` (committer-identity SHA shift only — trees byte-identical).
- Source-security regression guard: 30/30 unit tests pass, including all five
  static guards against the confirmed malicious vectors.
- Recovery procedure vs the (future) cleaned remote: no conflicts exist with
  the current remote state because publication is blocked; when the owner
  completes containment, Option A (bundle fetch + push) remains primary and
  Option B (patches on a clone of clean `main`) the verified fallback. The
  README's pre-push `git ls-remote` re-check step stands.

## 7. Candidate and production fingerprints

- **Candidate (content tip `6f21b7c`; hardened series `5540e93`):**
  `063847e3c9a52cb9fe20c685f6eee0300dc50b472f52ddaefce486a51d240438` —
  **reproduced exactly this session** by a full fresh build (docs/test/editor
  files in the series are not part of the built artifact, so per the
  fingerprint rule no new fingerprint was generated).
- **Production (all three providers):**
  `5f83cf72d29e5ec7cdfc753d43a1063edbf9cd1258350f8c80f0bd81593803ff` —
  re-verified 36/36 exact-byte this session. Undeployed candidate;
  production unchanged.

## 8. Regression results (fresh, this session)

Execution environment and checkout were established trustworthy before any
gate ran (tree hash byte-exact vs the accepted record; source-security guards
green; `package.json` scripts statically clean with no lifecycle hooks; git
hooks stock; no shell-startup tampering; no token env vars). Playwright
browsers were reinstalled after the recycle (stale 1200 cache vs required
build — environment repair, not a product defect).

| Gate | Expected baseline | Result |
| --- | --- | --- |
| Unit tests (incl. 5 source-security guards) | 30/30 | **PASS 30/30** |
| Production build + release fingerprint | reproduce `063847e3…` | **PASS — exact** (typecheck; integrity 54 cases + 19 articles; vite + SSR; 180 prerendered routes / 170 indexable; SW) |
| qa-vite browser QA (incl. axe-core WCAG A/AA on 12 EN/AR routes, offline, responsive, media) | 228/228 | **PASS 228/228** |
| Cross-browser (Chromium desktop/mobile + Firefox desktop/narrow) | 32/32 | **PASS 32/32** |
| SEO / social meta | 0 issues | **PASS 0 issues** (og:* 12/12; sitemap 170 URLs / 110 work entries; canonical; hreflang) |
| Production parity (three providers) | 36/36 at `5f83cf72…` | **PASS 36/36** |
| Documented-links probe | 30/30 HTTP 200 | **PASS 30/30** (all five primary domains live) |
| Physical Android (UX-02C/02D) | owner gate | NOT RUN — no physical device in sandbox (unchanged) |

No guard was weakened and no regression was hidden; nothing needed weakening —
every gate reproduced its baseline exactly.

## 9. Remaining owner actions (exact checklist, in order)

Statuses: verified incomplete = fresh session-12 evidence; unknown = not
anonymously observable, no completion evidence.

1. **Revoke/rotate the four exposed credentials** (GitHub PAT, Vercel key,
   MCP tokens) and review GitHub → Settings → Applications, personal access
   tokens, deploy keys and repository webhooks. — **UNKNOWN** (rotation cannot
   be verified from outside; using the values is forbidden).
2. **Close PR #45 without merging** (or force-reset its branch to `460301d`
   after rotation). — **VERIFIED INCOMPLETE** (open, malicious head `dd0beeb`).
3. **Audit Vercel deployment `4jLLfnBaAMnCUa`** (the tainted-head frontend
   build that invoked `node init` before failing ~16 s in, 2026-12-24 12:14)
   and **rotate Vercel build environment variables/secrets**. — **UNKNOWN**.
4. **Review GitHub Actions runs `51582767334` / `51582767365`** (both failed
   at the pre-install integrity guard before `npm ci`; payload not executed on
   GitHub runners) and **the corresponding Cloudflare Workers build failure**
   (tainted worker never deployed). — **UNKNOWN**.
5. **Review the December 4–16 tainted-branch build history** (Vercel previews,
   Actions runs) for earlier payload executions in that window. — **UNKNOWN**.
6. **Merge PR #46** (re-verified safe this session) or take the equivalent
   from patches 0013/0014, which additionally remove the arming flag and the
   dormant remnant and add the negative-tested guard suite. — **VERIFIED
   INCOMPLETE** (open, unmerged, `main` unmoved).
7. **Delete or force-reset the 19 tainted branches** (incident doc §3).
   — **VERIFIED INCOMPLETE** (all tips unchanged).
8. **Complete development-machine persistence investigations** (machines that
   built the repo Dec 4–10 or opened tainted checkouts in VS Code: check
   `core.hooksPath`, unknown SSH keys, persistent processes; no new
   credentials on a machine until cleared). — **UNKNOWN** (no BridgeHead or
   other authorized remote access exists in this sandbox).
9. **Then apply the export from the owner's authorized access**:
   `git fetch <bundle> Development:Development && git push origin Development`
   (or `git am --keep-cr` with the 19 patches), open the Development→main PR,
   merge, deploy the three providers, and verify
   `node scripts/verify-release.mjs <vercel> <cloudflare> <firebase>`
   returns `063847e3…0438` on all three. Re-run `git ls-remote origin` before
   pushing and stop if any tip is unexpected.

Items 1–8 gate item 9. A passing build is not incident clearance; production
stability must not be traded for release speed.

## 10. GO / NO-GO decision

- **Security (merge / push / deployment): NO-GO.** Containment is not
  verified: 0 of 10 owner checklist actions have any evidence of completion;
  three are verified incomplete with fresh evidence (PR #45 open with the
  malicious head; PR #46 unmerged; 19 tainted branches untouched); PR #45's
  head remains a live RCE dropper behind a PR page. Until the §9 checklist is
  completed through authorized access, no publication operation may proceed,
  and this sandbox will perform none.
- **Release candidate itself: GO (preserved).** `5540e93` / tree `2426c90…` /
  fingerprint `063847e3…0438` — statically audited, guarded by the
  negative-tested source-security suite, fully regression-green, export
  apply-tested both ways, ready for controlled recovery the moment containment
  is confirmed.
- **Production: HOLD (clean and stable).** All three providers verified
  byte-identical at `5f83cf72…383ff` this session; no provider configuration
  was changed by this session; rollback remains inherent because nothing new
  was deployed anywhere.

**Session-12 definition of success — met:** the security situation was
accurately re-established from scratch with fresh evidence, containment
evidence (and its absence) is documented per-item, and the clean candidate is
preserved, revalidated and apply-tested for controlled recovery.
