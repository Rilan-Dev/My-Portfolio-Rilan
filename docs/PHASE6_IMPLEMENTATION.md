# Phase 6: Localization, evidence, telemetry and isolated drafts

## Published content changes
44 Arabic project summaries and 19 Arabic article summaries, two directories, 140 sitemap entries, English links and Arabic RTL layouts. This is summary localization, not full translation of every technical paragraph. Portfolio CMS wording updated to reflect version-controlled publishing. Arabic pages added to the public-only offline allowlist.

Fabric Fusion public landing page verified (HTTP 200), captured and recorded; 6 cases have actual public demonstration media. Mtton Google Play listing reached, not a device install. School system public deployment returned 404. Cyberbullying public app reached login only. No private product data or simulated screenshots published.

## Source-content audit
Phase 2 checkouts: 10 repositories, 9,729 eligible files, 1,917,145 lines, 860 Markdown files, 1,286 test-related paths. 1,973 files excluded by sensitive name, generated/vendor/asset paths, type or size. My-Documentations: 127 eligible Markdown files and 4,292 headings processed. Machine-assisted content scan, not line-by-line manual review, code authorship attribution or test execution. The earlier 72/78 structural inventory remains the baseline. The broader fresh-checkout scan was blocked by a transient tailnet connection failure. No private raw code or paths published.

## Independent drafts
The Worker provides /api/cms/probe and /api/cms/{projects|posts}/{slug}. GitHub Actions OIDC uses a custom audience, fixed issuer, RS256 signature verification, repository/owner/actor IDs, main branch and exact manually dispatched workflow. Unknown entries, invalid payloads, non-owner tokens, expired tokens and revision conflicts fail closed. SQLite-backed Durable Object stores drafts independently of Firebase. Published content remains versioned static assets, unchanged by draft saves.

Run the owner-only Portfolio CMS drafts workflow on main. Probe writes, reads and deletes an ephemeral key. Read/save accepts an existing slug, expected revision and public-only draft fields. Workflow inputs and artifacts are not a private-data store; never include secrets. Export a selected entry from /admin, use its JSON in the save workflow, then download the result artifact. To publish, use node scripts/import-server-draft.mjs result.json projects|posts slug --apply in a checkout, review diff, regenerate relevant files, and submit a PR. No direct publication or shared database changes.

## Analytics
Opt-in only on the Cloudflare hosting origin. Coarse page category, rounded TTFB/FCP/LCP and approximate cumulative layout-shift sum are written to Analytics Engine; no unique visitor ID, exact URL, user-agent, referrer, IP field or cookies included in the event. DNT/GPC suppress sending. Preview events tagged separately. Counts are opt-in page events, not unique visitors or representative traffic. Public ingestion is untrusted telemetry and susceptible to forged requests; use for diagnostic trends only. Firebase continues as static hosting without ingestion.

Query (requires authorized Cloudflare Analytics Engine SQL API access):
SELECT blob2 AS category, SUM(_sample_interval * double1) AS opted_in_loads,
  SUM(IF(double4 >= 0, _sample_interval * double4, 0)) / NULLIF(SUM(IF(double4 >= 0, _sample_interval, 0)),0) AS approx_mean_lcp_ms
FROM rilan_portfolio_rum_v1
WHERE blob1 = 'production' AND timestamp > NOW() - INTERVAL '7' DAY
GROUP BY category
ORDER BY opted_in_loads DESC

Direct Cloudflare API KV/D1 listing returned authentication/membership errors; Git-integrated build is the deployment route. Analytics readback and aggregate dashboard require authorized API access.

## External acceptance
LinkedIn direct compose resolved the intended profile in the owner's authenticated local browser; independent visitor eligibility and message delivery unverified. No messages sent. Search Console signed in but Add a website did not register click delivery; property ownership/sitemap submission not verified. Physical Android/iOS and independent ATS vendor testing remain outstanding. 38 cases lack actual project media; private demonstrations require approved sanitized environments. Full Arabic translations, comprehensive source/manual review and aggregate analytics observation are not claimed complete.

## Deployment correction
The initial Cloudflare preview failed with the combined new bindings. The SQLite Durable Object migration has been separated into wrangler.cms.jsonc and worker/full.mjs to preserve production. The default deployment excludes PORTFOLIO_DRAFTS; the authenticated CMS returns unavailable after authorization until an authorized production migration is applied. The full configuration passed local dry-run; remote migration and authenticated persistence remain unverified.

The second Cloudflare preview also failed with only the Analytics Engine binding. Both optional backend configurations are preserved (wrangler.analytics.jsonc and wrangler.cms.jsonc); the default deployment has been restored to the known-good static asset configuration and the public analytics controls are disabled. Production backend activation remains blocked by Cloudflare deployment permissions/configuration. No analytics collection is claimed.
