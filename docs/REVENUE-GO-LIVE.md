# Revenue go-live · minimum operational path

**Product:** ADINKRAROTA guest → member subscription  
**Price:** `$2.22/month` (`monthly-membership` in `lib/products.ts`)  
**Canonical site:** https://adinkrarota.3eyecrosstrain.com  

You do **not** need cenacle or EnterFace bundled to charge for the deck. This app is the storefront.

---

## What sells (today)

| Tier | What they get | Paywall |
|------|----------------|---------|
| **Visitor** | Browse gallery + guidebook (no account) | — |
| **Guest** (free account) | 7 saved readings/year, single + 3-card | Celtic / heavy spreads trial |
| **Member** | Unlimited spreads, journal, KaiRis readings, Spin Cycle | Stripe subscription |

Funnel: **Gallery / Reading** → hit limit or **Pricing** → **Register** → **/membership/checkout** → webhook → `account_type: member`.

---

## Production checklist (caretaker ~30 min)

### 1 · Deploy latest app

```bash
cd ~/DinkraAdd
git status
git pull origin main
# merge your branch with gallery fix + revenue CTA, then:
git push origin main
```

Vercel project **`re-connect0/dinkra-add`** redeploys from `main`.

### 2 · Vercel env (Production)

Required for money:

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Auth + profiles |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client auth |
| `SUPABASE_SERVICE_ROLE_KEY` | Webhook profile updates |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Checkout UI |
| `STRIPE_SECRET_KEY` | Checkout session |
| `STRIPE_WEBHOOK_SECRET` | `POST /api/webhooks/stripe` |
| `NEXT_PUBLIC_BASE_URL` | `https://adinkrarota.3eyecrosstrain.com` |

Optional: `ADINKRAROTA_ALL_ACCESS_CODE` for `/studio` operator bypass (not public marketing).

Copy from `.env.example` + `CANONICAL_DEPLOY.md`. **Do not** commit secrets.

### 3 · Stripe

1. Dashboard → **Developers → Webhooks** → endpoint  
   `https://adinkrarota.3eyecrosstrain.com/api/webhooks/stripe`  
   Events: `checkout.session.completed`, `customer.subscription.*` (see existing webhook handler).
2. Use **Live** keys on Production when ready to charge real cards (Test mode for dress rehearsal).

### 4 · Supabase

- Auth redirect URLs include `https://adinkrarota.3eyecrosstrain.com/**`  
- `profiles` table + RLS (migrations under `scripts/`)

### 5 · Smoke test (real money path)

1. Incognito → `/pricing` → **Join** → register guest.  
2. `/membership/checkout` → complete Stripe (test card `4242…` in test mode).  
3. `/membership/success` → profile shows member; Celtic spread unlocked.  
4. Stripe Dashboard → subscription active.

---

## Local dev (optional)

Revenue flow **requires** full `.env.local` (Supabase + Stripe). Guest gallery alone works with **no** env.

---

## HTML-static alternative (later)

- **Revenue now:** hosted Next app above.  
- **Demo only:** static gallery slice without checkout (no recurring revenue without a payment host).

---

## After deploy

- Share link: **https://adinkrarota.3eyecrosstrain.com/pricing**  
- Social / email: free deck exploration; member line from `MEMBER_UPSELL` in `lib/site-brand.ts`.

*Lux et Veritas · witness checkout once before marketing blitz*