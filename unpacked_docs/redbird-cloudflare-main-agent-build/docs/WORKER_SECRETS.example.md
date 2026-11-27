# Cloudflare Worker secret setup

Run these from the project root after creating the Worker and configuring Wrangler bindings. Never commit actual values.

```bash
wrangler secret put DOC_SIGNING_SECRET
wrangler secret put TELEGRAM_BOT_TOKEN
wrangler secret put TELEGRAM_WEBHOOK_SECRET
wrangler secret put TELEGRAM_ALLOWED_CHAT_IDS
wrangler secret put OWNER_UIDS
# Required before partner referral links can be attributed
wrangler secret put AFFILIATE_SIGNING_SECRET
# Optional model providers:
wrangler secret put GEMINI_API_KEY
wrangler secret put OPENAI_API_KEY
# Optional Cloudflare control-plane API token (scoped to required zones/account):
wrangler secret put CLOUDFLARE_API_TOKEN
```

Set non-secret values in `wrangler.jsonc`:
- `FIREBASE_PROJECT_ID`
- `APP_ORIGIN`
- `APP_BASE_URL`
- `AI_PROVIDER_ORDER`
- `WORKERS_AI_MODEL`
- `SHOP_HOSTNAMES` (comma-separated exact purchased hostnames; no scheme or path)
- `ALLOWED_ORIGINS` (comma-separated HTTPS origins for the exact purchased host)

The Cloudflare Operations UI is not a live control-plane integration until a server-side adapter is implemented and tested. A token alone is not enough; use minimum API permissions and enforce per-action approval.
