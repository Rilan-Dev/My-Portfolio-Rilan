# Portfolio security and content provenance

## Architecture and status
Public hosting is the Firebase Hosting project my-portfolio-rilan2025. The existing frontend Firebase configuration instead uses love-3f982 for Firestore, Auth and Storage. The Firebase console confirms the latter project also contains unrelated applications.

Public content renders entirely from a versioned and verified JSON snapshot. Public contact messages open an email draft and are never stored in the insecure shared Firestore database. Existing Firestore admin writes are not a trusted publication channel until the global security rules are repaired. The Hosting-only GitHub workflow does not deploy Firestore or Storage security rules.

## Live security rollout — important
DO NOT publish these repo rule files as a complete replacement for Firebase project love-3f982. Doing so would deny access to other apps sharing its databases/buckets. The repository rules are scoped examples for safe integration.

1. Export the currently deployed Firestore and Storage rules from love-3f982 and retain a backup.
2. Verify the intended Firebase Auth admin account (and email verification) or provision an authorized admin custom claim.
3. Merge only portfolio and contactMessages match blocks and portfolio Storage match block with existing live rules. Preserve other application rules.
4. Test public read, non-admin denied writes, editor writes, contact field validation and other apps using Firebase Emulator Suite.
5. Publish merged rules only through an authorized owner, then verify the editor and unrelated applications.
6. Add App Check or server-side rate limiting to protect public contact submission from spam.

The old backend rules allow any authenticated user to modify content and storage. This remains a live-project risk until the scoped rules are safely merged and deployed.

## Public data and privacy
The public information derives from the user's private master career profile and newer role resumes. Never commit or publish private source documents, passport, salary, visa, family contacts, birth dates, unverified KPI figures or source from employer-owned private projects.

Both data/exported-portfolio.json and public/data/exported-portfolio.json remain identical. The versioned snapshot is the verified publication source. Legacy admin modifications may carry publicEditedPaths metadata, but the public site does not consume Firestore changes while that shared database is open.

A destructive direct overwrite of portfolio/default is intentionally avoided without backing up live content and verifying admin authorization. See the public site and admin dashboard for currently published content and editor changes.

## Validation
Run node scripts/validate-portfolio.mjs, node --check on public JavaScript modules and live browser smoke tests. Watch GitHub Actions on main for Hosting and Pages deployment success.


## Verified live security finding (2026-12-04)
The love-3f982 Firestore Rules console displayed a root wildcard match with an unconditional allow read, write for all documents, and a warning that anyone can steal, modify or delete data. It also contains unrelated application collections. An immediate portfolio-only global rules replacement would disrupt those apps. For safety, public pages use only the checked-in snapshot and local images, and the public contact form opens a mailto draft instead of writing messages to this backend. The legacy Firebase admin remains accessible to authenticated users but changes to that backend are not automatically published to the public site.

The shared-project rules must be coordinated with its other app owners and all access use cases before a scoped security rollout. Do not represent that backend as secured merely because the separate public static website is safe from untrusted writes.

## Phase 5 migration
The legacy shared Firebase login and browser admin modules were retired from the public release. The new /admin draft workspace has no server-side write capability; exports are reviewed and imported locally using scripts/import-draft.mjs, then published via GitHub pull requests. The shared Firebase project's live rules remain unchanged. Prior implementation can be inspected in Git history at 77a5e14. Do not run old legacy patch scripts against the current release.
