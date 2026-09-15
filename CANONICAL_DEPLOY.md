# Canonical URL — one front door

**Canonical production URL:** `https://adinkrarota.3eyecrosstrain.com`

**Vercel project (source of truth):** `re-connect0/dinkra-add` → GitHub `jjn11111111/DinkraAdd`

## Environment

Set on Vercel (Production + Preview):

```
NEXT_PUBLIC_BASE_URL=https://adinkrarota.3eyecrosstrain.com
```

Remove obsolete `GROQ_API_KEY` — no longer used.

## Custom domain (done)

`adinkrarota.3eyecrosstrain.com` is attached to **dinkra-add** (moved from `v0-conversation-context-review`, verified 2026-09-14). Production deploy tracks `main` (`fc2403d`+).

To re-verify: `vercel domains verify adinkrarota.3eyecrosstrain.com --scope re-connect0`

## Supabase auth URLs

Authentication → URL configuration:

- **Site URL:** `https://adinkrarota.3eyecrosstrain.com`
- **Redirect URLs:** include `https://adinkrarota.3eyecrosstrain.com/**`, `https://*.vercel.app/**`, `http://localhost:3000/**`

## Stripe webhooks

Webhook endpoint must hit the **dinkra-add** deployment:

`https://adinkrarota.3eyecrosstrain.com/api/webhooks/stripe`

After domain move, send a test event from the Stripe dashboard.
