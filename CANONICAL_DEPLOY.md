# Canonical URL — one front door

**Canonical production URL:** `https://adinkrarota.3eyecrosstrain.com`

**Vercel project (source of truth):** `re-connect0/dinkra-add` → GitHub `jjn11111111/DinkraAdd`

## Environment

Set on Vercel (Production + Preview):

```
NEXT_PUBLIC_BASE_URL=https://adinkrarota.3eyecrosstrain.com
```

Remove obsolete `GROQ_API_KEY` — no longer used.

## Unify the custom domain

If `adinkrarota.3eyecrosstrain.com` still points at an older Vercel project (e.g. `v0-conversation-context-review`):

1. Vercel → **old project** → Settings → Domains → remove `adinkrarota.3eyecrosstrain.com`
2. Vercel → **dinkra-add** → Settings → Domains → add `adinkrarota.3eyecrosstrain.com`
3. Redeploy **dinkra-add** from `main`

## Supabase auth URLs

Authentication → URL configuration:

- **Site URL:** `https://adinkrarota.3eyecrosstrain.com`
- **Redirect URLs:** include `https://adinkrarota.3eyecrosstrain.com/**`, `https://*.vercel.app/**`, `http://localhost:3000/**`

## Stripe webhooks

Webhook endpoint must hit the **dinkra-add** deployment:

`https://adinkrarota.3eyecrosstrain.com/api/webhooks/stripe`

After domain move, send a test event from the Stripe dashboard.
