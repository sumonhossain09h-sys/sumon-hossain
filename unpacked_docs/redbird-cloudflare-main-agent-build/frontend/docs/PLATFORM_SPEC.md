# Redbird International — Unified Platform Specification

## Product objective

One secure command center for buyer relationships, apparel/export documents, product review catalogues, AI-assisted workflows and Telegram operations. The dashboard is mobile-first, supports narrow screens and low-bandwidth connections, and keeps one navigation and one identity model.

## Main modules

### 1. Executive overview
- Buyer, document and task KPIs
- Recent document register and buyer activity
- Service health with a clear distinction between live checks and demo state
- Astra quick actions

### 2. Buyer CRM
Buyer profile fields:
- Buyer ID (immutable server-generated identifier)
- Legal company name, contact person, country, address
- Business email, phone, website
- Buyer status: lead, pending review, active, suspended
- Payment terms, preferred currency, incoterms and shipping destination
- Assigned account manager and staff access scope
- Buyer notes, review history, attachments and timestamps

Each buyer has a profile page/card, related documents, catalogue versions, order/shipment history and activity timeline. Sensitive fields are visible only to authorized roles.

### 3. Document lifecycle
Supported document types:
- Commercial Invoice
- Proforma Invoice
- Packing List
- Purchase Order
- Buyer Review / Product Review
- Shipment Summary
- Certificate of Origin (template and data validation required)

Lifecycle:
1. Select buyer and document type.
2. Load a versioned template and validated business data.
3. Run arithmetic, required-field and consistency checks.
4. AI may suggest corrections, but cannot silently certify legal or customs data.
5. Admin reviews and approves the final version.
6. Server renders PDF, calculates SHA-256 digest and signs the document record.
7. Store immutable version metadata and private file object.
8. Generate QR code pointing to a random verification reference.
9. Verify through a public endpoint that reveals only minimum safe metadata.
10. Record download, share, revoke and reissue events in the audit log.

A QR code alone does not make a document authentic. Authenticity depends on a trusted server-side record and signature validation.

### 4. Product review catalogue
- Multi-image upload with file-type and file-size checks
- Image resize/compression and thumbnails
- Product style, SKU, fabric, composition, color, size range and buyer notes
- Reorder images, add captions and group by collection
- Export buyer-specific catalogue PDF
- Store catalogue versions and share only through expiring access links

### 5. Astra AI automation
Agent workflow:
1. Receive instruction from dashboard or authenticated Telegram user.
2. Resolve the requesting user's role and permitted project scope.
3. Parse intent and propose a structured task plan.
4. Classify each action as read-only, modifying or high-impact.
5. Ask for approval before modifying, sending, deleting, publishing or changing access.
6. Execute only allowlisted server tools with schema-validated arguments.
7. Store tool inputs/outputs, actor, approvals, timestamps and result.
8. Deliver result and generated files to the authorized channel.

The model must never grant itself permissions, invent document verification status, or use arbitrary shell execution for business operations.

### 6. Telegram
- Owner/staff chat allowlist
- Secret-token webhook verification and replay protection
- Commands for status, tasks, approvals and buyer/document lookup
- PDF delivery using a protected `sendDocument` service
- Per-chat permissions, rate limits and file scanning
- Delivery receipt and audit event for every outgoing file

The supplied legacy code currently has Telegram text sending and inbound file processing; dedicated PDF delivery must be implemented and protected before launch.

### 7. Security and administration
Roles:
- Owner: all business settings and approval authority
- Admin: operational administration, limited by explicit grants
- Document manager: create/review documents, cannot manage users or secrets
- Buyer manager: buyer and catalogue access within assigned scope
- Staff: least-privilege task access
- Auditor: read-only access to permitted audit records

Controls:
- Firebase Auth with MFA for privileged roles
- Server-side Firebase ID-token verification on every protected route
- Custom claims / role mapping and per-resource authorization
- Private Cloud Storage; short-lived signed URLs
- Secret Manager for Gemini, Telegram, Google and Cloudflare credentials
- Immutable audit events, retention policy and export
- CSRF/origin controls, CSP, secure headers and per-route rate limits
- Backups, restore tests, key rotation and incident response

## Core data model

### `buyers/{buyerId}`
`legalName`, `contactName`, `country`, `address`, `email`, `phone`, `website`, `status`, `paymentTerms`, `currency`, `incoterms`, `destinationPort`, `assignedTo`, `createdAt`, `createdBy`, `updatedAt`.

### `documents/{documentId}`
`buyerId`, `type`, `title`, `status`, `currentVersionId`, `verificationRef`, `filePath`, `sha256`, `signatureKeyId`, `issuedAt`, `issuedBy`, `createdAt`, `updatedAt`.

### `documents/{documentId}/versions/{versionId}`
`version`, `filePath`, `sha256`, `signature`, `schemaVersion`, `approvedBy`, `approvedAt`, `createdAt`, `changeSummary`.

### `catalogues/{catalogueId}`
`buyerId`, `title`, `productIds`, `version`, `filePath`, `status`, `createdBy`, `createdAt`.

### `tasks/{taskId}`
`requestedBy`, `source`, `instruction`, `plan`, `riskTier`, `status`, `approvalRequired`, `approvedBy`, `toolCalls`, `result`, `createdAt`, `completedAt`.

### `auditEvents/{eventId}`
`actorId`, `actorRole`, `action`, `resourceType`, `resourceId`, `outcome`, `ipHash`, `userAgentSummary`, `timestamp`, `correlationId`.

## Non-functional requirements

- Responsive from 320px mobile widths to desktop displays.
- Lazy-load catalogue imagery and paginate long tables.
- Resize large uploads client-side and validate again server-side.
- Keep essential text workflows usable with low bandwidth.
- Provide loading, empty, error and offline states.
- Use optimistic UI only for reversible actions; show sync state and conflict resolution.
- Do not store API keys, access tokens or private document contents in localStorage.
- Local browser storage in the current preview is for demonstration only; production records must be server-backed.

## Launch gates

Do not enable production document issue, QR verification, AI write actions or Telegram PDF delivery until authentication, role checks, immutable audit, server-side PDF signing and verification tests have passed.


## Unified websites and Astra Main Agent

See [ASTRA_MAIN_AGENT_BLUEPRINT.md](./ASTRA_MAIN_AGENT_BLUEPRINT.md). The owner uses one Astra command surface for websites, code/content updates, Cloudflare operations, local workspace, sales, documents and accounting. Specialist agents are delegated workers behind one policy engine. Production publishing, DNS/security changes, financial posting, destructive operations and external messages require explicit approval. All execution and authorization happen server-side.
