# Deck provenance · v0.1.0 (LAB / opt-in)

Architecture ACK · exact JSON schema pin HOLD.

## Enable (local only)

```bash
ADINKRAROTA_PROVENANCE_ADAPTER=1 npm run dev
```

Default **off** → `card-data.ts` behavior unchanged.

## Invariant

**Card identity** (`id`, artwork path, suit/number) is separate from **mapping** (`mapping_set_id`, Adinkra link, meaning layers). A card may participate in multiple mapping sets without identity drift.

## Data

Frozen snapshot: `data/deck-snapshot-v0.json` (exported from KaiRis-Lab fixture).

## Trace

`?trace=1` on `/api/ai-reading` — **development only** (`NODE_ENV=development`).
