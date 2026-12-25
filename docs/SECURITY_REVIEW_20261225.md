# Security review — 2026-12-25 (pre-publication, session 9)

Scope: the full Development series `b84b2c7..1ccd7ec` (11 commits, candidate
`063847e3…0438`) plus the sandbox working tree, reviewed before any publication
attempt. Method: anonymous read-only git commands, pattern scans (counts only,
matches never printed) and byte-level hash verification. No credentials were
used at any point.

## 1. Working-tree integrity incident (detected and resolved)

At session start, `git status` reported 311 tracked files modified. Diagnosis:

- `git diff --stat`: 311 files changed, **0 insertions, 0 deletions** — no
  content change anywhere.
- Every diff hunk was `old mode 100644 → new mode 100755`: the sandbox
  restart restored every tracked file with the executable bit set. Index
  (committed truth) said 644; disk said 755.

Verdict: infrastructure permission drift, **not tampering**. Resolution: disk
modes restored from the index for every tracked file (`git ls-files -s`
guided; `node_modules` untouched so runtime executables kept their bits).
After restoration: 0 dirty files, clean checkout at `1ccd7ec`, HEAD tree
`59ac52cec37133a52f8a38f5b02ab5e5b55c1ea9` — identical to the tree that was
apply-tested from the exported bundle in the prior session, so the committed
series is provably intact.

## 2. Series audit (b84b2c7..1ccd7ec)

- Scope: 20 files changed, +1734 / −14; change types: 8 Added, 12 Modified.
- Added files: 6 docs records + 2 evidence binaries
  (`interactive-ai-interface-primary-20261224.jpg/.webm`), all created mode
  100644.
- **CI / deploy surface untouched**: zero changes under `.github/`,
  `vercel.json`, `wrangler*.jsonc`, `firebase.json`, `firestore.rules`,
  `storage.rules`, `worker/`, `backend/`, `.firebaserc`.
- **Secret scan of the full diff: 0 matches** (GitHub PAT, OpenAI-style sk-,
  AWS AKIA, Google AIza, Slack xox*, PEM key headers).
- **Suspicious added lines: 0 matches** (curl/wget, eval, child_process,
  base64 decoding, token/key/secret env access).
- **Symlinks: 0. Mode changes within the series: 0.**

## 3. Evidence binary provenance

Recomputed SHA-256 of every provenance evidence file against the committed
records in `data/project-media-provenance.json`:

- Images: **21/21 PASS** (byte-exact)
- Videos: **21/21 PASS** (byte-exact, all with recorded hashes)

No evidence file deviates from its recorded provenance hash.

## 4. Credential status and access determination

- The two chat pastes in `upload/` are identical copies (33,114 bytes each,
  one credential pattern each — classified, never printed, never used).
  They are treated as the exposed set of 2026-12-24. Owner declined rotation
  (recorded session 8); revocation status is **unknown** — the owner must
  check the GitHub / Vercel / MCP provider dashboards; this sandbox cannot
  determine it without using them, which it will not do.
- Access enumeration: no `gh`, no Vercel/wrangler/firebase CLIs, no SSH keys,
  no credential helpers, no token-bearing environment variables, no Camofox
  or BridgeHead endpoints reachable from this sandbox. An anonymous push
  attempt was made once and captured: `fatal: could not read Username for
  'https://github.com': terminal prompts disabled` (exit 128).
- Consequently: push, merge and provider deployment remain blocked. The
  apply-ready bundle path (owner's own authorized GitHub access) is unchanged.

## 5. Verdict

**PASS for publication from the security standpoint.** The series carries no
CI/workflow/secret/symlink/mode anomalies, all evidence binaries match their
provenance hashes, and the working tree is verified byte-identical to the
accepted candidate tree. Publication itself remains blocked exclusively by
the absence of authorized access — not by any security finding.
