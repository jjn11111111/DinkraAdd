# Local bible calibration (Living Ten Worlds × readings)

Adapts the **Dialectically Generated Local Bible** idea (blk8755 / KaiRis Drive lineage) for ADINKRAROTA: your **readings + chat** become witnesses that map cards to **real events**, so KaiRis speaks to *your* path over time—not a generic deck.

## Architecture

| Layer | Role |
|-------|------|
| **Living Ten Worlds** (`lib/local-bible/ten-worlds.ts`) | Ten life-state lanes (Hell → Buddhahood) for tagging chat |
| **Life witnesses** (`lib/local-bible/calibration-client.ts`) | Short excerpts + spread cards + world id |
| **Labyrinth tags** (`lib/labyrinth-navigator/`) | Cross-card symbolic threads (optional complement) |
| **KaiRis chat** | Sends `localBibleContext` with each `/api/ai-reading` request |

## Sovereignty / privacy

- Storage default: **browser `localStorage`** key `adinkrarota-local-bible-v0` (participant-sovereign, on-device).
- No server upload unless you later opt into journal sync.
- Witnesses are **alignment candidates**, not identity claims or clinical labels.

## How calibration works

1. After a spread, open **KaiRis Collaborator** chat.
2. Describe what happened in plain language (“yesterday at work…”, “my partner and I…”).
3. If the message looks like a **life event** (not “interpret the cards”), a witness is recorded:
   - Inferred **Ten World** lane
   - Card ids on the cloth
   - Short excerpt (max 400 chars)
4. Next messages include a **LOCAL BIBLE CALIBRATION** block so replies bridge cards ↔ your recent events.
5. **Card world weights** accumulate (e.g. Magician often appears when you speak from Learning).

## Import a seed

The bundled **Field Bible** pack (`KS-FIELD-BIBLE-DECK-SEED-v0`) lives at `lib/local-bible/data/field-bible-deck-seed-v0.json`. It carries major-arcana **world lean weights** plus contemplative **template witnesses** (not personal data), aligned with the KS-PKG-KOVACH-FIELD-BIBLE / Living Ten Worlds lineage.

| Action | How |
|--------|-----|
| One-click | KaiRis chat header → sprout icon |
| JSON file | Book icon → choose `ADINKRAROTA_LOCAL_BIBLE_SEED/1.0` export |
| API | `GET /api/local-bible/seed` (same bundled JSON) |

`importLocalBibleSeed()` merges weights and witnesses idempotently (`importedSeedIds` on the profile). Your chat-derived witnesses are kept unless you later add a replace mode in tooling.

## Export

From devtools console on the reading page:

```js
JSON.parse(localStorage.getItem("adinkrarota-local-bible-v0"))
```

Or use `exportLocalBibleJson()` from `@/lib/local-bible` in a future settings panel.

## Related docs

- `docs/LABYRINTH-NAVIGATOR-DECK.md` — symbolic cross-links between cards
- `docs/ENTITLEMENT-CONTRACT.md` — membership gates for AI chat

## Future (not in this slice)

- Optional **Supabase** sync of witnesses for signed-in members
- Heavier Drive packs (FYREMIND full memory archives) as optional downloadable seeds
- UI world picker when inference is ambiguous