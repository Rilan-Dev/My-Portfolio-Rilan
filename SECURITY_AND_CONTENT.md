# Portfolio security and content provenance

## Architecture and status
Public hosting is the Firebase Hosting project my-portfolio-rilan2025. The existing frontend Firebase configuration instead uses love-3f982 for Firestore, Auth and Storage. The Firebase console confirms the latter project also contains unrelated applications.

Public content now renders from a versioned and verified JSON snapshot first. Existing Firestore editor saves can override explicitly edited content fields. The Hosting-only GitHub workflow does not deploy Firestore or Storage security rules.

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

Both data/exported-portfolio.json and public/data/exported-portfolio.json remain identical. The versioned snapshot is the verified publication source. New admin modifications use publicEditedPaths for selective Firestore overrides.

A destructive direct overwrite of portfolio/default is intentionally avoided without backing up live content and verifying admin authorization. See the public site and admin dashboard for currently published content and editor changes.

## Validation
Run node scripts/validate-portfolio.mjs, node --check on public JavaScript modules and live browser smoke tests. Watch GitHub Actions on main for Hosting and Pages deployment success.
