# Isolated portfolio backend (deployed, storage connected)

Node 22 serverless API with a dedicated Neon PostgreSQL database, owner-only GitHub OIDC draft operations, optimistic revision updates, and capped opt-in analytics. Cloudflare and Firebase continue to serve the public site. This is an alternative to the optional Cloudflare binding implementation.

## Activation and acceptance gates

On 5 December 2026 the production-only sensitive `DATABASE_URL` was configured with the existing non-admin `portfolio_runtime` role, health returned `ready:true`, and [authenticated persistence probe 47456498644](https://github.com/Rilan-Dev/My-Portfolio-Rilan/actions/runs/47456498644) passed. Analytics remains disabled until consent and synthetic acceptance are verified.
1. The separate personal Vercel project is rilan-portfolio-backend, with verified stable API origin https://rilan-portfolio-backend.vercel.app. The API is deployed and denies anonymous draft/metrics access. Keep the public static site separate.
2. In Vercel's protected production environment, configure DATABASE_URL directly from Neon for the restricted portfolio_runtime role. Never commit a credential or paste it into chat. No credential is included in this repository.
3. Keep PORTFOLIO_RUM_ENABLED unset initially. Verify GET /api/portfolio?op=health returns ready:true, and unauthenticated probe/read/save/metrics requests return 401.
4. The owner-only Portfolio CMS drafts workflow now targets that fixed origin and preflights the health endpoint before requesting an OIDC token. After health passes, run operation probe, then read/save and revision-conflict acceptance using public-only draft content. Do not publish drafts automatically.
5. Only after readback succeeds, enable PORTFOLIO_RUM_ENABLED=yes on the production API, run synthetic acceptance separately from real traffic and update the public consent UI and fetch endpoint. Respect consent, GPC/DNT and allowed origins. Keep analytics disabled until this is verified.
6. Run the protected Portfolio CMS drafts workflow with operation metrics and verify aggregate readback. Counts are participating page events, not unique visitors; layout shift is an approximation. The public telemetry endpoint is untrusted and can receive forged events. The database caps each category at 1000 accepted loads per UTC day; infrastructure-level abuse protection still needs review.

The API accepts only slugs from lib/entries.mjs, which CI checks against the public snapshot. Update the allowlist when adding entries. Auth mirrors the existing owner/main/workflow restrictions. The backend does not publish content. Public production pages have not been switched to this service. Tests in tests/backend.test.mjs exercise request validation using an injected store; the independent live database probe is recorded separately.
