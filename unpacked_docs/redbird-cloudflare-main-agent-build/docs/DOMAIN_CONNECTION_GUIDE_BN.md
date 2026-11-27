# Shopnokuthir ডোমেইন সংযোগ — নিশ্চিত hostname

## নিশ্চিত ডোমেইন

Cloudflare অ্যাকাউন্টে মালিকের শেয়ার করা Zone URL থেকে এই hostname নিশ্চিত হয়েছে:

- Canonical root: `swapsnokutheir.com`
- HTTPS primary URL: `https://swapsnokutheir.com/`
- `www` alias: `www.swapsnokutheir.com` — Worker page request-এ canonical root-এ 308 redirect করবে।

এই বানানই ব্যবহার করতে হবে। `www.swapnokoti.com` বা `shopnokuthir.com`-এর মতো অন্য root domain ব্যবহার করা হবে না। ব্র্যান্ড প্রদর্শনের নাম থাকবে `Shopnokuthir` / `স্বপ্নকুঠির`; কেনা ডোমেইনের বানান আলাদা হলেও URL-এ সঠিক মালিকানাধীন hostname-ই থাকবে।

## প্রজেক্টে ইতিমধ্যে কনফিগার করা হয়েছে

`wrangler.jsonc`-এ:

- `APP_ORIGIN`: `https://swapsnokutheir.com`
- `APP_BASE_URL`: `https://swapsnokutheir.com`
- `ALLOWED_ORIGINS`: root এবং `www` HTTPS origins
- `SHOP_HOSTNAMES`: `swapsnokutheir.com`
- Worker Custom Domain patterns: root এবং `www` hostname

Worker-এর page request `www.swapsnokutheir.com` থেকে canonical `https://swapsnokutheir.com`-এ HTTP 308 redirect করে। Storefront root `/`-এ পরিবেশনের জন্য HTML-এ CSS, JS ও hero asset path `/shopnokuthir/...` করা হয়েছে; canonical SEO URL root domain। Admin/API path একই Worker host-এ থাকবে, যেমন `/admin` ও `/api/*`।

## Cloudflare deploy-এর আগে আবশ্যিক preflight

Cloudflare Zone ইতিমধ্যে account-এর sidebar-এ দৃশ্যমান, কিন্তু এই মুহূর্তে DNS Records page-এর পূর্ণ রেকর্ড তালিকা যাচাই করা হয়নি। তাই deploy-এর আগে:

1. Zone status `Active` কি না দেখুন।
2. DNS > Records-এ `@` এবং `www`-এর বর্তমান A, AAAA ও CNAME রেকর্ড পর্যালোচনা করুন। পুরোনো website origin, email/MX, SPF, DKIM, DMARC বা verification TXT রেকর্ড অক্ষত রাখুন।
3. `@` বা `www`-এ আগে থেকে থাকা CNAME বা অন্য live website target থাকলে সেটি কী কাজে লাগে যাচাই না করে মুছবেন/বদলাবেন না। Worker Custom Domain-এর hostname-এ আগে থেকে থাকা CNAME থাকলে conflict হতে পারে।
4. `wrangler.jsonc`-এ থাকা `routes` অনুযায়ী `npm run deploy` Worker deploy করবে এবং root + www Custom Domains attach করার চেষ্টা করবে। Custom Domain সেটআপে Cloudflare প্রয়োজনীয় DNS record ও TLS certificate পরিচালনা করতে পারে; তবে Zone active এবং hostname conflict-মুক্ত থাকতে হবে।
5. Deploy সফল হলে `https://swapsnokutheir.com/`, `https://www.swapsnokutheir.com/`, `https://swapsnokutheir.com/admin`, `/api/health` ও `/shopnokuthir/` পরীক্ষা করুন। `www`-এর পেজ 308 redirect হয়ে root-এ যাবে।

## Deployment-এর জন্য এখনো প্রয়োজন

- Cloudflare authenticated Work/browser control অথবা মালিকের নিজস্ব মেশিনে `wrangler login`।
- `wrangler.jsonc`-এর `database_id` placeholder-এর জায়গায় তৈরি D1 database ID।
- R2 bucket ও Queue resource বাস্তবে তৈরি ও binding মিলিয়ে দেখা।
- Firebase project ID ও auth domain config।
- প্রয়োজনীয় Worker secrets (Firebase verification config, AI provider keys, Telegram bot token ইত্যাদি)—কখনো `wrangler.jsonc` বা source code-এ plaintext নয়; `wrangler secret put` দিয়ে রাখতে হবে।
- D1 remote migrations সফলভাবে apply করা।
- DNS preflight, Worker deploy এবং HTTPS smoke test।

## নিরাপত্তা

- Cloudflare password, OTP, recovery code বা API token chat-এ পাঠাবেন না।
- Existing Redbird production Worker/records যাচাই ছাড়া overwrite করবেন না।
- Live payments, phone calls, AI Try-On generation, courier booking এবং customer order acceptance সংশ্লিষ্ট provider integration ও end-to-end test শেষ না হওয়া পর্যন্ত demo/disabled থাকবে।

## সহজে প্রকাশের চেকলিস্ট

ধাপে ধাপে নির্দেশনা: `docs/CLOUDFLARE-PUBLISH-CHECKLIST-BN.md`।
