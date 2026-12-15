# AdinkraRota gatekeeper · DinkraAdd wiring (v0)

Fail-closed **CARD_GATE** / **GLYPH_GATE** seals and **diag** membrane checks for First Light LAB exports.

## Modules

| Path | Role |
|------|------|
| `lib/adinkra-gate/crypto.ts` | Canonical SHA-256 (sorted JSON) |
| `lib/adinkra-gate/gatekeeper.ts` | Hypercube roots, seals, commute binding |
| `lib/adinkra-gate/diag-membrane.ts` | Backend policy, DIAG stack, `gateWithDiag` |
| `lib/adinkra-gate/manifest.ts` | Primary-78 mapping rows |
| `lib/adinkra-gate/hypercube-pilot.ts` | v0.3 pilot cell seeding |
| `lib/adinkra-gate/verify.ts` | Shared verify pipeline |
| `app/api/gate/verify/route.ts` | POST verify API |

## API

`POST /api/gate/verify`

```json
{
  "card_id": "fool",
  "branch_id": "first-light-lab",
  "stance": "accept",
  "shore_role": "witness"
}
```

Returns `ADINKRAROTA_GATE_VERIFY/0` with `tarot_shore` / `adinkra_shore`, `wire`, optional seals when `diag_verdict === "OK"`.

## First Light export

`adinkrarota-first-light-encounter-v0` may include a `gatekeeper` block from the verify API (local JSON only; `no_canon_mutation` unchanged).

## Local check

```bash
npx --yes tsx scripts/verify-gate-fool.ts
```

Cenacle spec lane: `processes/m5-hearth/DINKRAADD-GATEKEEPER-INTEGRATION-v1.md`.