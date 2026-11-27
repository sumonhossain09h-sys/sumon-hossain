# Consolidated feature map

| Area | Existing Astra project evidence | Unified dashboard surface | Production dependency |
|---|---|---|---|
| Astra AI | Gemini chat, Astra personality, workspace tools, image/TTS routes | Astra AI Agent | Authenticated API, tool allowlist, approvals, quota/cost controls |
| Buyer CRM | User profiles and customer chat exist; no dedicated export-buyer CRM model found | Buyers | Firestore buyer schema, company/contact validation, role rules |
| Documents | Business document generation route, workspace docs and versions | Documents | Canonical templates, server PDF renderer, versioning, signed verification |
| QR verification | No complete signed document verification workflow found | QR action on document records | Verification endpoint, random opaque IDs, signature/digest registry |
| Product review | ProductCatalogModal and GarmentStudioCanvas | Product catalogue | Private object storage, image processing, buyer-specific catalogue permissions |
| Telegram | Telegram bridge, status/config/send/process-file endpoints | Telegram control | Secret webhook, chat allowlist, server auth, safe PDF delivery |
| Task automation | Task manager, priority, approval, sub-agent orchestration | Task approvals | Owner identity, policy engine, idempotency, audit log |
| Security | Firebase rules, security modals, audit routes | Security & audit | Close unauthenticated API paths, remove hardcoded credentials, MFA, logging |
| Integrations | Google, GitHub, Cloudflare, WhatsApp, Base44 components/routes | Integrations | Per-integration OAuth scopes, secret vault, connection health checks |
| Mobile/low bandwidth | React/Vite app, IndexedDB Firestore persistence | Responsive shell | PWA cache strategy, pagination, image resizing, offline queue conflict handling |

## Consolidation principle

Keep one navigation and one identity model. Existing Astra modules should be exposed as dashboard modules or API capabilities, not copied into parallel apps. Buyer, document and verification records must share stable IDs and access policies.
