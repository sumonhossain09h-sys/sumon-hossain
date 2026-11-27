# Cloudflare-এ Shopnokuthir প্রকাশ — সহজ চেকলিস্ট

## আপনার নিশ্চিত Domain

`https://swapsnokutheir.com/`

Cloudflare Zone: `swapsnokutheir.com`
`www.swapsnokutheir.com` মূল URL-এ redirect হবে।

## A. Cloudflare Dashboard-এ যাচাই

1. এই Zone খুলুন: `https://dash.cloudflare.com/2309be483bbea00b7baf6cca958f1e37/swapsnokutheir.com`
2. Overview-তে Zone status `Active` কি না নিশ্চিত করুন।
3. DNS > Records-এ `@` ও `www`-এর A/AAAA/CNAME রেকর্ড দেখুন।
4. পুরোনো ওয়েবসাইট, email MX, SPF, DKIM, DMARC ও verification TXT record থাকলে সেগুলো নোট করুন; কোনো রেকর্ড বুঝে না নিয়ে delete/replace করবেন না।
5. `@` বা `www`-এ conflicting CNAME থাকলে Worker Custom Domain যোগ করার আগে সেটির ব্যবহার যাচাই করতে হবে। পুরোনো website এখনো দরকার হলে cutover plan ছাড়া সেটি সরাবেন না।

## B. Deployment environment

1. Node.js LTS এবং npm install থাকতে হবে।
2. প্রজেক্ট root-এ `npm install` চালান।
3. `npm run install:frontend` চালান।
4. `npx wrangler login` চালিয়ে নিজের Cloudflare account authorize করুন। Password বা OTP কাউকে দেবেন না।
5. `npx wrangler d1 create redbird-command-center` দিয়ে D1 তৈরি করে ফেরত পাওয়া `database_id` `wrangler.jsonc`-এ বসান। আগে থেকে একই নামে database থাকলে নতুনটি তৈরি না করে বিদ্যমানটির পরিচয় যাচাই করুন।
6. `redbird-private-documents` R2 bucket ও `redbird-task-events` Queue বিদ্যমান কি না যাচাই করুন; না থাকলে Cloudflare dashboard/CLI দিয়ে তৈরি করে config binding-এর সঙ্গে মিলিয়ে নিন।
7. Firebase project ID ও auth settings এবং প্রয়োজনীয় Worker secrets সঠিকভাবে সেট করুন। Secret source code বা `wrangler.jsonc`-এ লিখবেন না।

## C. Build ও deploy

প্রজেক্ট root থেকে:

```bash
npm run build:frontend
npx wrangler deploy --dry-run
```

Dry-run সফল, D1/R2/Queue bindings নিশ্চিত, production secrets সেট এবং DNS preflight সম্পন্ন হলেই:

```bash
npx wrangler d1 migrations apply redbird-command-center --remote
npx wrangler deploy
```

`wrangler.jsonc`-এ root এবং `www`-এর Worker Custom Domain staged আছে। Deploy-এর সময় Cloudflare custom hostnames/DNS/TLS configure করার চেষ্টা করবে। Existing DNS conflict বা inactive zone থাকলে আগে তা নিরাপদে সমাধান করতে হবে।

## D. Smoke test

- `https://swapsnokutheir.com/` — Shopnokuthir storefront
- `https://www.swapsnokutheir.com/` — canonical root-এ 308 redirect
- `https://swapsnokutheir.com/admin` — Redbird Astra admin application
- `https://swapsnokutheir.com/api/health` — API health endpoint (যদি worker-এ health route থাকে)
- Product CSS/JS/images load, cart, mobile layout এবং security headers

## E. Live commerce চালুর আগে

Customer login, server-side order/inventory, payment status verification, COD, courier webhooks, commissions/rewards ledger, partner payout, AI voice, phone provider এবং AI Try-On privacy/deletion workflow end-to-end test করতে হবে। এগুলো যাচাই না হওয়া পর্যন্ত real payment/order নেওয়া যাবে না।
