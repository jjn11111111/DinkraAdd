# Better Auth + Postgres migration (feature-flagged)

Default production path remains **Supabase** (`ADINKRAROTA_AUTH_STACK=supabase` or unset).

Experimental stack: **self-hosted Postgres + Better Auth + Drizzle**, Stripe unchanged.

## Feature flag

```bash
# .env.local (experimental)
ADINKRAROTA_AUTH_STACK=postgres

DATABASE_URL=postgresql://user:pass@localhost:5432/adinkrarota
BETTER_AUTH_SECRET=   # openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3000
```

| Stack | Auth UI / session | Entitlement writes (webhooks) | `syncMembershipFromStripe` |
|-------|-------------------|-------------------------------|----------------------------|
| `supabase` (default) | Supabase | Supabase admin | Supabase |
| `postgres` | **Still Supabase** until parity | Drizzle (`lib/entitlement/drizzle-store.ts`) | **Still Supabase** until parity |

Turn on `postgres` only when `DATABASE_URL` and Better Auth secrets are set. Webhook handler picks store via `lib/auth/auth-stack.ts`.

## What is scaffolded today

- `lib/db/schema.ts` — Better Auth tables + `profiles` / `readings` (Postgres, no `auth.users` FK)  
- `lib/auth/better-auth.ts` — Better Auth server instance (email/password)  
- `app/api/auth/[...all]/route.ts` — `/api/auth/*` handler  
- `lib/auth/auth-client.ts` — browser client (for future sign-in UI)  
- `drizzle.config.ts` + `scripts/003_postgres_better_auth_schema.sql`  
- Shared Stripe webhook logic in `lib/entitlement/*`

## Parity checklist (before switching UI off Supabase)

Do **not** set `ADINKRAROTA_AUTH_STACK=postgres` in production for **end-user auth** until each row passes.

### Sign-in

- [ ] Email/password sign-up and sign-in via Better Auth (`authClient.signUp.email` / `signIn.email`)  
- [ ] Password reset flow (replace `lib/supabase/recovery-email-client.ts`)  
- [ ] OAuth providers if you rely on them in Supabase dashboard  
- [ ] `middleware.ts` session refresh (replace `updateSession` from `@supabase/ssr`)  
- [ ] `components/auth-provider.tsx` reads session from Better Auth, not Supabase  
- [ ] Auth return redirects (`auth-return-redirect.tsx`, magic links)

### Profile bootstrap

- [ ] Trigger or hook: create `profiles` row on user create (today: Supabase trigger on `auth.users`)  
- [ ] Registration intent / `member_pending` if still used

### Journal / readings

- [ ] `auth-provider.tsx` `saveReading` insert path  
- [ ] `lib/access-control.ts` `getUserAccess`  
- [ ] RLS equivalent: app-layer checks or Postgres policies on `user_id`  
- [ ] Server actions that call `createClient()` from `@/lib/supabase/server`

### Membership / Stripe

- [ ] `app/actions/stripe.ts` — resolve `user.id` from Better Auth session  
- [ ] `syncMembershipFromStripe` — Drizzle profile updates + optional metadata sync shim  
- [ ] `lib/spin-cycle-access.ts` admin restore path  
- [ ] Webhook entitlement store (done when flag on)

### Ops

- [ ] `DATABASE_URL` backups, migrations (`drizzle-kit migrate` or apply `003_*.sql`)  
- [ ] Remove or dual-run Supabase env vars  
- [ ] E2E: `scripts/e2e-guest-magician-trace.mjs` against postgres stack  

## Suggested cutover order

1. **Dual-write nothing** — webhooks to Drizzle in staging while UI still Supabase (only if sharing same `profiles` table — **not** recommended across two DBs).  
2. **Preferred:** migrate data once: export Supabase `profiles` + `readings`, import to Postgres with id map if user table changes.  
3. Flip UI to Better Auth in preview.  
4. Flip production auth; keep Stripe keys and webhook URL stable.  
5. Decommission Supabase project after soak period.

## Local drizzle commands

```bash
npx drizzle-kit generate
npx drizzle-kit push   # dev only
npx drizzle-kit migrate
```

## Related

- `docs/ENTITLEMENT-CONTRACT.md` — Stripe ↔ profile fields (stack-agnostic)