# One Control Center — Astra Main Agent

## User experience rule
There is one login, one dashboard, one command box and one approval inbox. Business brands appear as selectable workspaces inside the same Websites/Business area. Specialist agents are internal workers and are never separate dashboards.

## Brand workspaces
- Redbird International: B2B buyer portal, garment stock sourcing, QC/reprocessing, manufacturing coordination, catalogues and export documents.
- Shopnokuthir: B2C storefront, product collections, customer accounts, cart, orders, promotions and customer support.
- Future websites: add a site record and grant Astra only the tools for that site.

## One agent, specialist delegation
Astra Main Agent coordinates:
- Website Builder
- Cloudflare Operations
- E-commerce Operations / Sales Representative
- Buyer Relations
- Sourcing & QC
- Product Catalogue / Content & Media
- Document Control
- Accounts
- Messaging (Telegram now, WhatsApp later)
- Local Workspace / Ollama

The database seed for the original agents is in `worker/migrations/0001_init.sql`; added specialists are in `worker/migrations/0003_unified_site_agents.sql`.

## Universal command behavior
For every request Astra must:
1. Identify the business/site and the requested outcome.
2. Inspect only data the signed-in user can access.
3. Create a step-by-step plan and list affected records/files/services.
4. Classify risk: read-only, reversible draft, external/high-impact.
5. Use only approved typed tools. Never execute raw model-generated shell or SQL.
6. Require owner approval for publish/deploy, DNS, WAF/security, access changes, outbound buyer messages, final document issue, deletion and financial posting.
7. Run the approved tool and verify the returned result.
8. Record actor, approval, tool, result, timestamp and rollback reference.

## Website editing flow
- Register each website with `siteId`, business, canonical domain, repository/project, preview environment and production environment.
- Product image changes go through private upload, virus/type/size checks, optimization, metadata and preview.
- Code changes happen in a temporary branch/worktree, not directly in production.
- Run typecheck, lint, tests, dependency audit and production build.
- Produce a preview URL and diff for owner review.
- Publish only after explicit approval, then health-check and store deployment ID.
- Keep last known-good release for rollback.

## Cloudflare operations
Use a scoped API token stored only as a Worker secret. Start read-only:
- List zones and inspect DNS records.
- Inspect SSL/TLS, Workers/Pages deployments, WAF and rate-limit settings.
- Inspect traffic/security events and plan usage where API permissions permit.
Then add approval-gated write tools:
- DNS create/update/delete.
- Worker/Pages deployment and rollback.
- WAF/rate-limit/cache changes.
- Domain/origin and TLS setting changes.

Never ask the user to paste the Cloudflare token into Astra chat or frontend settings. Never claim Cloudflare plan is unlimited; show actual plan and quota usage from provider data.

## Local folder integration
The included Python companion is outbound-only and pairs using a short-lived code. Configure `REDBIRD_WORKSPACE_ROOT` to the folder the owner chooses. The companion only handles allowlisted text file list/read/write and Ollama inference; it blocks credentials, hidden files, traversal and shell execution. Local operations stop when that computer is offline. Cloud workflows continue independently.

## Multi-model routing
- Cloudflare Workers AI: default hosted open-weight model (subject to account quota).
- Ollama local node: optional private/local inference; compute depends on the owner's device.
- Gemini and OpenAI-compatible providers: optional adapters; only configure if the user supplies keys and accepts their provider terms.
- Route by task class, privacy, latency and configured quotas. Never promise unlimited free hosted inference.

## Current delivery boundary (important)
The current UI includes the unified Websites and Cloudflare Operations control surfaces. The current Worker includes Firebase ID-token verification, buyer/document/task/accounting APIs, signed-document verification, Telegram text/PDF delivery and local node pairing. The current AI endpoint returns model responses; it does not yet have a fully enabled general-purpose tool execution loop. The Cloudflare Operations page is currently a safe request/diagnostic entry point, not a live Cloudflare API console. Website cards are not yet connected to actual repositories or domains. Do not advertise these functions as live until the corresponding server-side tool adapters, site registry, approvals, execution workers and end-to-end tests are implemented.

## Production go-live checklist
- [ ] Configure Firebase Auth, verified owner UID and MFA.
- [ ] Apply D1 migrations 0001, 0002 and 0003.
- [ ] Bind private R2 bucket, D1 database, Queue and Workers AI.
- [ ] Set Worker secrets (document signing, Telegram, optional AI providers, scoped Cloudflare token).
- [ ] Connect each site's Git repository/project and preview/production environments.
- [ ] Implement and test Cloudflare read-only API adapter.
- [ ] Implement approval-gated Cloudflare/site deployment executor with rollback.
- [ ] Add rate limits, request idempotency, alerting, backup and restore drills.
- [ ] Run cross-role, IDOR, prompt-injection, QR tamper, Telegram allowlist and deployment rollback tests.
- [ ] Only then enable production write actions.
