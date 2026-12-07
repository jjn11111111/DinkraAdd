# Entitlement contract (Stripe ↔ profiles)

This document is the **source of truth** for how ADINKRAROTA decides **guest** vs **member** access. Stripe remains the billing authority; the app mirrors entitlements in `profiles` (and optionally auth metadata for UX hints only).

## Canonical rule

**Authoritative field:** `profiles.account_type` ∈ `{ guest, member }`.

- Gates (`lib/membership-server.ts`, `lib/access-control.ts`, server routes) must read **`profiles`**, not `user_metadata.account_type`.
- `syncAuthMembershipMetadata` copies `account_type` into Supabase `user_metadata` **after** profile updates for faster client hints; if they disagree, **profile wins**.

## Stripe identifiers on profile

| Column | Meaning |
|--------|---------|
| `stripe_customer_id` | Stripe Customer id (`cus_…`) |
| `stripe_payment_id` | **Subscription** id (`sub_…`), not PaymentIntent |

## Checkout session contract

Created in `app/actions/stripe.ts`:

| Field | Required | Purpose |
|-------|----------|---------|
| `metadata.userId` | Yes | App user id (Supabase `auth.users.id` today; Better Auth `user.id` when migrated) |
| `metadata.productId` | Yes | Catalog id from `lib/products.ts` |
| `metadata.userEmail` | Recommended | Support / reconciliation |
| `subscription_data.metadata.userId` | Yes | Subscription-level lookup if checkout metadata is stripped |
| `mode` | `subscription` | Monthly membership |
| `status` | `complete` | Required before promoting to member |

## Webhook events → profile mutations

Handler: `app/api/webhooks/stripe/route.ts` (delegates to `lib/entitlement/handle-stripe-webhook.ts`).

### Promote to `member`

**Event:** `checkout.session.completed`

**Conditions (all required):**

1. `session.metadata.userId` is set  
2. Subscription id present on session  
3. `session.status === "complete"`  
4. Payment ok: `payment_status` is `paid` or `no_payment_required`, **or** subscription checkout escape hatch: `mode === "subscription"` + subscription id + `status === complete` (embedded checkout race)

**Writes:**

```text
account_type              = 'member'
membership_purchased_at   = now() (ISO)
stripe_customer_id        = session.customer (if string)
stripe_payment_id         = subscription id
updated_at                = now()
```

**Side effect (Supabase stack only):** `syncAuthMembershipMetadata(userId, 'member')` — clears `registration_intent` from metadata.

### Downgrade to `guest`

**Events:** `customer.subscription.deleted`, `invoice.payment_failed`

**Lookup:** `profiles` where `stripe_customer_id` = customer **or** `stripe_payment_id` = subscription id

**Writes:**

```text
account_type = 'guest'
updated_at   = now()
```

(Does not clear Stripe ids — aids `syncMembershipFromStripe` recovery.)

**Side effect (Supabase stack only):** `syncAuthMembershipMetadata(userId, 'guest')` per matched row.

### Log-only (no profile change today)

**Event:** `invoice.payment_succeeded` — renewal acknowledgment; member should already be `member`.

## Manual reconciliation

**Action:** `syncMembershipFromStripe` (`app/actions/membership-sync.ts`)

**When:** User paid but webhook missed or env was wrong.

**Logic:**

1. Load profile for signed-in user  
2. If `stripe_payment_id` is `sub_*` and Stripe status `active` or `trialing` → promote  
3. Else if `stripe_customer_id` → list subscriptions  
4. Else if email → list Stripe customers by email → active subscription → promote  

**Writes on success:** same member fields as webhook (may omit `membership_purchased_at` if missing).

## Access derivation (app layer)

| `account_type` | Readings | Premium features |
|----------------|----------|------------------|
| `guest` | 7 per calendar year (`readings` count) | `GUEST_FEATURES` |
| `member` | 1 per day | `MEMBER_FEATURES` |

Feature flags: `lib/products.ts` (`GUEST_FEATURES`, `MEMBER_FEATURES`).

## Security

- Verify webhook signature with `STRIPE_WEBHOOK_SECRET` in production.  
- `getCheckoutSession` must match `session.metadata.userId` to current session user.  
- Service role / Drizzle admin path only on server; never expose to browser.

## Migration note (Postgres + Better Auth)

When `ADINKRAROTA_AUTH_STACK=postgres`, the **same contract** applies; only the entitlement store implementation changes (`lib/entitlement/drizzle-store.ts`). User ids remain opaque strings; Stripe metadata unchanged.

See `docs/BETTER-AUTH-MIGRATION.md` for UI/session parity checklist.