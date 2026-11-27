# Security review of uploaded source archives

Scope: static review of `red-bird-autonomous-agent (6).zip`, comparison with `(5).zip`, and inventory of `livebet-ai.zip`. This is not a penetration test.

## Archive findings

1. The `(5)` and `(6)` Redbird archives contain the same 137 archive entries and matching SHA-256 hashes for their files. They are duplicate source snapshots, not two separate apps.
2. `livebet-ai.zip` contains only seven scaffold/configuration files and no application source or substantive feature implementation.
3. The Redbird project contains a large React/TypeScript frontend (52 TSX files), Express server, Firebase integration, Telegram/WhatsApp bridges, Gemini service, task manager, sub-agent orchestration, catalogue studio and many integration modals.

## High-priority risks observed

- `src/config/firebase.ts` includes a hardcoded owner password and a fallback path that can auto-create an owner account. Remove this flow, rotate the credential, and require a controlled owner bootstrap.
- `src/utils/securityLock.ts` contains a hardcoded default master password. A browser-side password gate is not server authentication; remove the static secret and use authenticated sessions with server-side authorization.
- Several Express routes appear without authentication middleware, including task listing/creation/approval, Telegram sending/file processing, chat/document generation, security rule management, integration management, sub-agent delegation and the pipeline terminal dispatch route. Apply authentication and per-role authorization to every privileged route.
- `/api/security/rules` mutation and several security/integration controls are directly callable in the current server code without visible route-level auth checks.
- The existing Firestore rules contain an admin helper that trusts matching email strings without an explicit email-verified check. Require `request.auth.token.email_verified == true`, prefer custom claims, and validate staff membership server-side.
- The Firestore rules permit broad owner/admin writes for document and profile subcollections without the schema/immutable-field validation described by `security_spec.md`. Align the rules and schema tests.
- The server uses `express.json({ limit: '30mb' })`; large untrusted payloads should have route-specific lower limits, content validation and rate limits.
- No global Helmet/security-header middleware, global CORS policy or standard rate-limit middleware was visible in the inspected server setup. Configure explicit trusted origins, CSP and rate limits.
- Telegram environment examples contain fixed authorized chat IDs. Replace sample IDs with deployment-specific configuration and enforce the allowlist on every inbound and outbound action. The inspected Telegram bridge exposes text sending and inbound file processing, but no dedicated `sendDocument`/PDF delivery method was found; implement a protected document-delivery API before enabling PDF delivery from Telegram.
- `README_WINDOWS_TERMINAL.md` includes a sample live-looking pipeline key in a command example. Treat it as exposed; rotate it if it was ever valid and replace it with a placeholder.
- Several UI/docs describe status as “verified”, “active”, “synchronized” or “healthy” while some corresponding routes include mock/simulated values. Distinguish live telemetry from demo/static values in the product.

## Before production

1. Rotate all credentials that may have been included in source archives; store secrets only in a server-side secret manager.
2. Add a single auth middleware that verifies Firebase ID tokens and checks roles/custom claims. Add route-by-route authorization tests.
3. Require MFA for owner/admin roles; implement staff permissions by resource and action.
4. Add immutable audit events for login, buyer read/export, document create/update/download/verify, QR generation, Telegram delivery, AI tool calls and approvals.
5. Require human approval for irreversible/high-impact AI actions; never let the LLM choose its own permissions.
6. Add Telegram webhook secret validation, chat ID allowlisting, replay protection, message/file limits and safe file scanning.
7. Move buyer/document/image data out of localStorage and into private Firestore/Cloud Storage with rules and backend validation.
8. Generate official PDFs server-side from approved templates, hash/sign them, store immutable versions and verify them through a server endpoint.
9. Add automated tests: unauthenticated access, cross-buyer access, staff privilege escalation, IDOR, upload abuse, prompt injection/tool abuse, replay and rate-limit tests.

## Verification limitation

The uploaded source includes `bun.lock` but no `package-lock.json`; therefore `npm ci` cannot run as-is. A full dependency install, production build, unit test and runtime integration test were not completed during this static review. No claim is made that the legacy app currently builds or that its API integrations work end-to-end.
