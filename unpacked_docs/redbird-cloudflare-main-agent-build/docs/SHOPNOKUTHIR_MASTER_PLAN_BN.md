# Shopnokuthir + Redbird Unified Business System

## Executive direction

This project combines two separate operating businesses in one controlled administration workspace:

- **Shopnokuthir** — a Bangladesh-focused, men-first fashion retail and wholesale destination, with women's fashion as a full secondary department.
- **Redbird International** — B2B garment sourcing, export-surplus procurement/processing, QC, packing and export operations.

The shared product is the **Astra Unified Command Center**. Each business keeps its own catalogue, customer/buyer journey, stock rules, reporting and operating team. Owner-level oversight, approvals, people operations, finance controls, documents, integrations and AI business advice are centralized.

## Shopnokuthir customer experience

1. Modern, editorial, mobile-first fashion store; men-first merchandising; women collection remains separately browsable.
2. Product taxonomy covers clothing, shoes, bags, watches, accessories and grooming. Each category is designed to have its own catalogue attributes, filters, size/color options, content and promotion settings.
3. Product detail should provide accurate images, product code, material, fit, care, size chart, availability, delivery/return information and genuine reviews.
4. **Complete the Look** recommends compatible products while allowing customers to buy the outfit as a bundle or individual pieces.
5. **Style DNA** stores voluntarily supplied size/style/budget preferences. Live accounts must be server-backed and customers must be able to edit/delete their preferences.
6. **Virtual Try-On** is a separate studio. The present prototype only previews the upload workflow locally. Production requires a privacy-reviewed image generation/editing provider, short retention, explicit consent, deletion, moderation, cost limits and fit-disclaimer. Generated images must never be represented as a guarantee of fit.
7. **LIZA** is the customer-facing shopping assistant. The present storefront assistant is a demo/rule-based preview, not a connected live AI model. Production LIZA should use approved catalogue and order tools, Bengali/English text and consent-triggered browser voice. Phone calls require a separate telephony provider and consent/call-policy workflow. Human support handoff is required for disputes, payment exceptions and sensitive cases.
8. **Trust Journey**: order confirmation → product/size/QC check → packing → courier handover → delivery → return/support. Only verified server/courier events should be shown as completed.
9. COD is a first-class checkout option. Online methods (bKash, Nagad, card gateway) must be server-verified through signed provider callbacks/status APIs. Do not trust a browser success redirect as payment confirmation.

## Retail, wholesale and partner model

Three distinct paths share one catalogue and inventory truth:

- **Retail customer** — regular listed price, customer account, cart, COD/online payment, order tracking and customer rewards.
- **Wholesale buyer** — verified business account, negotiated/approved price tier, MOQ, quotation/proforma invoice, bulk order workflow and payment terms.
- **Entrepreneur partner** — staged progression: Digital Sales Partner → Trained Reseller → Wholesale Partner. The entry route is low-inventory-risk where possible. Approval must be based on suitability and readiness, not merely registration.

Partners receive one-level, sale-based affiliate attribution. No multi-level or recruitment/tree commission. Commission is based on net merchandise after discounts, excluding shipping/tax, and becomes payable only after delivery and the configured return window. Returns/cancellations reverse or block earnings. Payout is a finance-reviewed process; the current system records payout requests but does not move money automatically.

Approved partner applications receive a unique partner code, affiliate referral code, course enrolments and a **draft** mini-store profile. Partner sub-stores should be published only after category access, legal/brand terms, fulfilment responsibility and support ownership are approved. All partner storefronts must use the central catalogue/stock/order system until a legitimate wholesale stock transfer is recorded.

## Rewards architecture

Keep three programs distinct:

1. **Partner Affiliate** — commission for referred fulfilled sales.
2. **Shopnokuthir Circle** — customer points for eligible purchases, credited after delivery and the return window; redemption constrained by minimum and per-order cap.
3. **Refer a Friend** — one-time first-order benefit for the new customer and a referrer bonus after the first eligible fulfilled order.

No reward is earned for recruiting a member. Self-referrals, duplicate identities, suspicious COD patterns, cancelled orders and returned products require controls/review. Publicly display clear terms, caps, expiry, exclusions and dispute handling before activation.

The starting settings stored in migration 0006 are proposals, not a promise to customers:

- Affiliate commission: 5%; attribution window: 30 days; minimum payout: BDT 1,000.
- Circle: 1 point per BDT 100; 1 point = BDT 1; minimum redemption 50 points; redemption cap 10% of eligible merchandise value.
- Refer-a-friend: 5% first-order benefit capped at BDT 200; referrer bonus 100 points; qualifying first-order floor BDT 1,000.

Before publishing these terms, validate gross margin by category, payment charges, return/COD failure rate, shipping subsidy, tax and fraud exposure. The owner can adjust limits in Growth & Rewards. Automated customer earning/redemption and commission accrual remain disabled until the trusted checkout, payment, fulfilment and returns lifecycle is integrated.

## Conversion and premium experience principles

The storefront should improve purchase confidence rather than pressure people into buying. Use authentic product photography, clear material/fit/size information, accurate stock, transparent delivery and return rules, verified reviews, accessible checkout, COD confirmation and helpful human/AI support. Do not use fake scarcity, invented review counts, hidden fees, fake countdowns or preselected add-ons. The visual direction is calm, editorial and mobile-first, with a clear hierarchy and restrained premium palette.

Recommended product journeys:

- **Complete the Look:** outfit bundles that can be bought together or item by item, with savings shown only when genuinely funded by margin.
- **Style DNA:** voluntary fit/style profile; customers can view, edit and delete it.
- **Trust Journey:** each fulfilment step is based on actual QC, packing and courier events.
- **LIZA Live:** context-aware product help, size guidance and order support; voice is opt-in, text remains available, and escalation to a human is always clear.

## Entrepreneur Academy

The proposed learning track is seeded in migration 0005:

1. Digital business foundations.
2. Product knowledge and honest selling.
3. Customer care and order handling.
4. Content, social selling and conversion.
5. Finance, margin and record keeping.
6. Fulfilment, COD and responsible growth.

A simple suitability review and small pilot cohort should precede scaling. Avoid mandatory large joining fees, forced inventory purchases or earnings claims. Partner income comes from genuine product sales or disclosed services, never from recruiting new members. In the implementation, newly approved partners start paused, receive six active course enrolments, and cannot be activated until the Academy course records are completed by an authorized admin. Activation also switches on their single-level affiliate profile. Mini-store publication remains a separate controlled step.

## Growth and affiliate safeguards

- Keep affiliate commission, customer loyalty points and refer-a-friend rewards in separate ledgers and policy sections.
- Commission only on fulfilled, eligible net merchandise sales; reverse on cancellations/returns and hold for review when COD or fraud signals are abnormal.
- Do not pay for recruitment, downlines or mere sign-ups. No customer reward should be issued for self-referral.
- Use an idempotent order reference, audit trail, expiry and reversal records for every financial or points movement.
- Finance approves actual payouts. The admin settings are planning controls, not proof that money has been transferred.
- Run a small cohort and evaluate contribution margin, returns, fraud and support load before expanding.

## People and Business Mentor

The owner/admin workspace contains employee directory, role/scope, responsibilities, assignments, due dates, priorities, blockers and check-ins. Monitoring is for assigned work outcomes and coaching; do not introduce covert surveillance or private-device tracking.

A dedicated **Astra Business Mentor** (`agentKind=business_expert`) is scoped to the user's two businesses. It should evaluate product mix, unit economics, customer trust, partner performance, inventory, sales, staffing and operational risk. Recommendations are saved as business advisories and require owner review before consequential changes. AI must not autonomously hire/fire staff, approve payments, set commercial terms or publish campaigns.

## Unified admin navigation

- Overview
- Websites (Redbird + Shopnokuthir)
- Buyers / Customers (customer live APIs still pending)
- Product Catalogue
- Documents
- Accounts
- Partner Network
- Growth & Rewards
- People & Mentoring
- Business Mentor
- Astra AI Agent
- Task Approvals
- Telegram Control
- Cloudflare Operations
- Integrations
- Security & Audit
- Local Workspace
- Settings

## Data and service architecture

- Cloudflare Pages/Workers: app delivery, API layer, routing and edge protections.
- Cloudflare D1: operational source of truth for catalogue/order/partner/people/finance records, subject to final production schema and migration review.
- Cloudflare R2: private documents and approved media.
- Firebase Auth: identity provider; role/claim mapping must be configured and tested before launch.
- Workers AI / external model provider / paired local Ollama: configurable AI inference. Model choice does not mean unlimited free compute.
- Payment, courier, WhatsApp, Telegram and PSTN voice: provider-specific adapters and signed webhooks; each is separate from the core domain model.

## Current implementation status

### Present in repository

- Cloudflare Worker, D1/R2/Queue bindings and Admin frontend foundation.
- Unified site management and Cloudflare operations planning surfaces.
- Business Expert / employee / assignment / check-in / advisory schema and API routes.
- Partner application / wholesale inquiry capture with a basic rate limiter.
- Partner approval, partner status management, six seeded training courses and enrollment, draft mini-store profiles and paused single-level affiliate profile creation. Partner activation is blocked until all active Academy courses are completed.
- Affiliate click capture with signed HttpOnly cookie (requires `AFFILIATE_SIGNING_SECRET`); click capture is not yet a completed order conversion.
- Growth settings and overview APIs; owner-only policy mutation; global affiliate rate/window/payout minimum syncs to all non-closed affiliate profiles.
- New admin pages for Partner Network, Growth & Rewards, People & Mentoring and Business Mentor.
- Shopnokuthir storefront: Men-first / Women departments, catalogue filters, Style DNA local demo, Complete-the-Look, local try-on upload preview, demo COD checkout, demo LIZA and Trust Journey content.
- Public partner application and wholesale enquiry forms; these create pending leads only.

### Not production-complete / do not claim live

- Real product/inventory catalogue APIs and merchant-ready price/stock management.
- Customer account, server cart, order creation, order Trust ID issuance, invoice and fulfilment lifecycle.
- Payment gateway credentials/callback verification and actual courier booking/tracking.
- Affiliate order conversion, final commission accrual/reversal, customer points earning/redemption, refer-a-friend qualification and real payout execution.
- Published partner mini-stores and custom-domain verification.
- Image-generation Virtual Try-On, hosted customer LIZA model, real-time voice and PSTN phone calls.
- Operational WhatsApp integration, marketing channel publishing and staff/partner portal sign-in.
- Production DNS/certificate/hostname setup and live deployment.

## Release gates

Do not accept live paid orders until the owner has confirmed the exact already-purchased domain and its registrar/DNS control; Cloudflare zone is active; production D1/R2 resources exist; Firebase project and owner claims are configured; all migrations have been applied and backed up; real inventory and policies have been reviewed; payment and courier callbacks pass end-to-end tests; customer privacy, returns and partner agreements are approved; security/rate-limit/logging/backup checks pass; and rollback procedures are documented.

The project may be previewed locally before these release gates. Demo data, sample prices, local-storage records, AI text samples and mock orders must be labelled as demos.
