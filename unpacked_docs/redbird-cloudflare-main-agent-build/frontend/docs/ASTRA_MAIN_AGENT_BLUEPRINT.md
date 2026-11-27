# Astra Main Agent — Unified Website & Business Control Blueprint

## Product decision
The user sees one simple application, not separate admin products. Astra is the single command surface. Specialist agents are delegated workers, not separate command centers.

## One navigation and one simple UI
The user sees one dashboard, one navigation and one universal command box. Do not create separate admin dashboards for each business. Use a small number of plain-language sections: Overview · Websites · Buyers · Product Catalogue · Documents · Accounts · Ask Astra · Approvals · Connections & Security. Telegram and local workspace are contextual tools inside the same workspace. Redbird International and Shopnokuthir are separate site cards within Websites, not separate admin products.

Provide global search, one command box, notifications, an approval inbox and activity history. Mobile uses compact navigation; advanced settings remain contextual. Support Bengali/English, 320px screens and low-bandwidth mode.

## Astra Main Agent
Astra is the orchestrator for:
- Redbird International B2B sourcing/export website and buyer portal.
- Shopnokuthir.com B2C e-commerce.
- Future websites and applications.
- Cloudflare, local workspace, communications, documents and accounting.

Delegated specialists:
- Website Builder: page sections, layout, code, accessibility, SEO and preview deployments.
- Content & Media: banners, product images, copy and catalogues.
- Commerce: product listing, inventory, cart, orders and customer support.
- B2B Sales: leads, RFQs, quotation drafts and follow-ups.
- Sourcing & QC: intake, inspection, reprocessing, packing and shipment.
- Documents: PDF creation, approval, signing, QR verification and delivery.
- Finance: bookkeeping drafts, reconciliation and reporting.
- Cloudflare Operations: DNS, domains, Workers, Pages, WAF, cache, TLS, security events and usage.
- Local Workspace: scoped operations inside a user-selected folder.
- Security/Audit: policy monitoring, configuration drift and audit records.

## Website update workflow
For “change the homepage image and publish”:
1. Confirm target site and environment.
2. Read current content/code and identify affected files.
3. Propose changes, preview and rollback point.
4. Run lint, type checks, tests, dependency/security checks and build in an isolated job.
5. Show preview URL and visual diff.
6. Require explicit owner approval for production publish, DNS changes, payment settings, access changes, destructive actions and external messages.
7. Deploy with least-privilege Cloudflare API token.
8. Verify health, record deployment ID and audit event; provide rollback.

Never allow arbitrary shell execution or treat Telegram messages as executable code. The model proposes; backend policy authorizes.

## Cloudflare Operations Agent
Read zone/DNS/domain/TLS status, Workers/Pages deployment state, analytics and security events. Propose DNS changes with before/after diffs. Manage deployments through reviewed CI/CD. Inspect WAF, rate limits, cache and origin health. Track plan/usage/limits and estimated cost; never promise unlimited free service. DNS changes, disabling security, origin changes, token changes and destructive actions require owner approval. Raw API tokens remain in secret bindings, never in browser or model context.

## Local folder + cloud runtime
The cloud agent runs in Cloudflare runtime with queues/scheduled workflows. A local companion runs only while the user's PC is on. The user selects a workspace root; the agent is confined to that root and allowed file types. Pair using a short-lived one-time code, bind a revocable device credential, use outbound-only secure connections and show cloud/local online status separately. No arbitrary shell, hidden files, credential files or deletion by default. Local tasks cannot run while the PC is off.

## Multi-model AI routing
Use provider adapters for Cloudflare Workers AI hosted open-weight models, Ollama on the paired PC, and optional compatible providers later. Route by task type, privacy, context, latency and quota. Use small models for classification, coding models for repository work and vision-capable models for image inspection where available. Log provider/model, latency and quota. Hosted free tiers have limits; local inference consumes PC resources. “Unlimited free” cannot be guaranteed.

## Simple user experience
One command: “Astra, update product photos on Shopnokuthir and prepare a preview.”
One task inbox: Proposed, Needs approval, Running, Completed, Failed.
Every task shows target, actions, risk, quota/cost estimate, approval and rollback. Use plain-language errors and safe defaults. Low-bandwidth mode uses compressed thumbnails, pagination, no autoplay and optional offline drafts. Never show fake online states or sample analytics as live data.

## Security and approvals
Risk tiers:
- Read-only: execute after authentication.
- Reversible drafts: prepare automatically; saving requires proper permission.
- External messages, publishing, DNS/security changes, permissions, money movement and deletion: explicit owner approval.
- Critical irreversible actions: re-authentication and second confirmation.

Every tool call requires strict schema validation, actor identity, tenant/site scope, policy check, idempotency key, result and immutable audit event. Model output is never authorization.

## Production acceptance
- Shared Firebase Auth identity and role model.
- Firestore tenant/site scoping and server-side authorization.
- Cloudflare Workers/Pages build, preview, production approval and rollback.
- Site registry: domains, repositories, environments and deployments.
- CMS sections, banners, product images and SEO metadata.
- Secure uploads and visibility controls.
- Agent registry, delegated tools, approval inbox and audit trail.
- Local companion pairing, workspace allowlist and device revocation.
- Telegram allowlists and PDF delivery; WhatsApp later through official business API.
- Accounting journal, source evidence and accountant review.
- Tests for authorization, prompt injection, cross-tenant access, DNS changes and document verification.
- No production launch until secrets, backups, observability and recovery are tested.


## Unified website control UI
The Websites screen is the one place to select Redbird International or Shopnokuthir. From there, Astra accepts natural-language requests for:
- Homepage and page-section changes.
- Product photo upload, optimization and gallery changes.
- Product descriptions, categories, stock visibility and catalogue changes.
- Website design, responsive layout, accessibility and SEO updates.
- Code changes, dependency checks, preview builds and release notes.
- Production publishing and rollback after owner approval.

Cloudflare Operations is a compact service panel in the same navigation, not a separate dashboard. It groups DNS/domains, Workers/Pages, WAF/network security, traffic/reliability, plan/usage and change history. Credentials are server-side only.

## Agent provisioning update
The main agent remains `astra-main`. The following specialist agents are seeded by migration `0003_unified_site_agents.sql`: `website_builder`, `cloudflare_ops`, `ecommerce_ops`, `sourcing_qc`, `content_media`, and `messaging_ops`. They are delegated workers and must never expose separate user-facing command centers. Delegation is currently a task-planning/queue capability; an external tool runner for Cloudflare/Git deployment must be separately configured and tested before claiming live execution.

## Current implementation boundary
The Websites and Cloudflare Operations pages added in this build are control surfaces that send scoped requests to Astra for planning. They do not yet deploy websites, edit DNS, publish product updates or change WAF settings. The current Worker does not yet contain a production Cloudflare API execution adapter or a CI/CD deploy runner. Connect each site to a repository/project/domain, implement scoped server-side tools, add approval execution and rollback, then run integration tests before enabling write actions.
