# Guest smoke · production ADINKRAROTA

**Site:** https://adinkrarota.3eyecrosstrain.com  
**Last guest trace:** 2026-12-07 (Playwright + [browser test](bc-1ae52990-8707-58b1-b883-1fe65457ab14))

## Magician · two paths (guest, no login)

| Path | URL flow | Gate |
|------|----------|------|
| Gallery | `/gallery` → search **Magician** → immersive viewer | Reading CTAs route to `/reading` → **sign-in** (`ReadingGate`) |
| Guidebook | `/guidebook` → Major Arcana → **The Magician** | None |

## Guest vs member (summary)

- **Free without account:** gallery, guidebook, Spin Cycle **case study** only.
- **After register (guest):** 7 saved readings/year (`GUEST_YEARLY_READINGS`).
- **Member ($2.22/mo):** interactive Spin Cycle, KaiRis Collaborator, journal, portal — requires `account_type: member`.

## Re-run smoke (maintainer)

```bash
npx playwright install chromium   # once per machine
node scripts/e2e-guest-magician-trace.mjs
# optional: ADINKRAROTA_URL=... ARTIFACT_DIR=./artifacts node scripts/...
```

Screenshots default to `/opt/cursor/artifacts/adinkrarota-guest/` on cloud agents.

## Member trace

Not automated here (needs real Supabase session). Use a test member login, then hit `/portal`, `/spin-cycle` (interactive), and `/reading` with quota badge.