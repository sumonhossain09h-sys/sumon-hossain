# স্বপ্নকুঠির + Redbird — বাস্তবায়ন সারসংক্ষেপ

## চূড়ান্ত পণ্য-দর্শন

- **Shopnokuthir:** Men-first premium fashion destination; women’s edit; retail, wholesale, affiliate, rewards এবং entrepreneur partner ecosystem.
- **Redbird International:** B2B sourcing, export surplus, QC, processing এবং garment export operations.
- **Astra Unified Command Center:** এক login ও এক admin dashboard-এ উভয় ব্যবসা, কর্মী, partner, rewards, reports, documents, finance, approvals ও AI business advice.

## Storefront-এ তৈরি করা অভিজ্ঞতা

- Responsive modern fashion storefront ও men/women department.
- Clothing, shoes, bags, watches, accessories ও grooming-এর catalogue taxonomy.
- Product search/filter, Complete-the-Look, wishlist, local Style DNA demo.
- Virtual Try-On upload/consent workflow preview; প্রকৃত garment generation এখনো সংযুক্ত নয়.
- LIZA floating assistant preview; real hosted AI voice/PSTN এখনো সংযুক্ত নয়.
- Demo COD checkout ও demo Order Trust ID; এগুলো live order নয়.
- Shopnokuthir Circle rewards explanation.
- Digital Sales Partner → Reseller → Wholesale Partner-এর staged path.
- Partner application ও wholesale enquiry forms; তারা কেবল pending applications/leads তৈরি করে.

## Admin-এ তৈরি করা নতুন বিভাগ

- **Partner Network:** application review, partner status, referral profile, course completion view.
- **Growth & Rewards:** affiliate, loyalty ও referral programme settings; owner-only update; overview.
- **People & Mentoring:** employee directory, role/business scope, work assignments, due dates, check-ins/coaching.
- **Business Mentor:** Shopnokuthir ও Redbird-এর জন্য dedicated advisory interaction এবং saved advisory records.

## পার্টনার অনবোর্ডিংয়ের সুরক্ষা

1. Application জমা পড়লে status pending থাকে; স্বয়ংক্রিয়ভাবে কোনো account/stock credit/commission চালু হয় না.
2. Admin যাচাই করে application approve করলে partner profile তৈরি হয়, কিন্তু শুরুতে paused থাকে.
3. Partner-এর জন্য Shopnokuthir Academy-এর ছয়টি course enrolment হয়.
4. সব active course complete হলে তবেই partner-কে active করা যায়.
5. Active partner-এর referral profile-ও active হয়.
6. কমিশন শুধু প্রকৃত eligible sale থেকে; member recruitment বা downline থেকে নয়.

## Growth policy — launch proposal, এখনো customer-facing promise নয়

- Affiliate 5%, attribution 30 days, minimum payout BDT 1,000.
- Circle: প্রতি BDT 100-তে 1 point; 1 point = BDT 1; minimum redemption 50 points; per-order cap 10%.
- Referral: qualifying first order-এ 5% capped at BDT 200; referrer bonus 100 points; proposed minimum first order BDT 1,000.
- Live order, return/refund, COD status ও customer account lifecycle যুক্ত না হওয়া পর্যন্ত actual accrual, redemption, payout এবং referral discount বন্ধ থাকবে.

## পরীক্ষা করা হয়েছে

- Migrations 0001–0006 SQLite-এ ক্রমানুসারে প্রয়োগ: PASS.
- Migration output: 31 tables; 6 active Academy courses; 1 default Growth settings row.
- `node --check` storefront JS: PASS.
- `node --check` storefront copy script: PASS.
- TypeScript `transpileModule` syntax diagnostics for App.tsx, BusinessHub.tsx and Worker index.ts: PASS.
- Storefront copy script: previously executed successfully; final build step re-run before packaging.

## যা এখনো live নয়

- Full Vite TypeScript typecheck / production bundle: dependency installation এই environment-এ timeout হওয়ায় সম্পূর্ণ run করা যায়নি.
- Production Worker deploy, D1/R2 provisioning এবং domain/DNS/TLS.
- Customer account, server cart, real order, invoice, secure Trust ID, actual COD workflow.
- bKash/Nagad/card gateway confirmation, courier booking/tracking, refunds.
- Order-linked affiliate commission, customer points earning/redemption, referral qualification and payouts.
- Publicly active partner mini-stores, partner/customer login and custom domains.
- AI image generation for Try-On, hosted LIZA model, realtime voice/PSTN phone support.
- WhatsApp and social advertising integrations.

## Domain policy

- নতুন domain কেনা হবে না.
- Cloudflare account-এর Zone URL থেকে কেনা domain-এর spelling `swapsnokutheir.com` নিশ্চিত হয়েছে। Wrangler config-এ canonical root, `www` alias redirect, CORS allowlist ও Worker Custom Domain pattern বসানো হয়েছে; DNS preflight ও authenticated deployment এখনো বাকি।
- Domain/DNS/TLS কোনো পরিবর্তন এই build-এর মাধ্যমে করা হয়নি.

## Local preview

Windows: project folder-এ `preview-shopnokuthir.bat` চালান; অথবা `shopnokuthir-storefront` directory থেকে `python -m http.server 8080` চালিয়ে `http://localhost:8080` খুলুন.

Admin preview-এর জন্য `frontend` directory-তে `npm install` করে `npm run dev` চালাতে হবে. Worker APIs/Auth না থাকলে admin-এর কিছু feature unavailable থাকবে.
