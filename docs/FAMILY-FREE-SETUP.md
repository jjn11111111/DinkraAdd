# Free setup · family + members (ACK)

| Door | How | Cost |
|------|-----|------|
| **Living room · First Light** | `family/Start First Light LAB.command` → `/first-light` on same Wi‑Fi | $0 (home Mac) |
| **Website · join / pay** | `https://adinkrarota.3eyecrosstrain.com` (Vercel Hobby) | $0 hobby tier; Stripe per sale only |

## Caretaker once

1. `~/DinkraAdd` → `git pull origin main` → `npm install` if needed.
2. Vercel **dinkra-add**: keep Supabase + Stripe env vars; webhook  
   `https://adinkrarota.3eyecrosstrain.com/api/webhooks/stripe`.
3. Production: leave **`NEXT_PUBLIC_FIRST_LIGHT_LAB` unset** so `/first-light` stays off the public site (404 is correct).

## Verify

```bash
curl -s -X POST https://adinkrarota.3eyecrosstrain.com/api/gate/verify \
  -H 'Content-Type: application/json' \
  -d '{"card_id":"fool","branch_id":"first-light-lab","stance":"accept"}' \
  | head -c 120
```

Expect `diag_verdict":"OK"` (gate on production after #17).

See `family/runbook.md` for family steps.