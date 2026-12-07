# Deck labyrinth navigator (OG KaiRis → ADINKRAROTA)

Port of **KS_LABYRINTH_LIVE_NAVIGATOR** concordance behavior for the 78-card deck: tags are **bearings**; cards sharing a bearing are **cross-linked** without flattening card copy.

## Source lineage

- OG fixture: `KS-LABYRINTH-LIVE-NAVIGATOR-0002` (`/api/bearings`, `label_folded`, `CROSS_SOURCE_ALIGNMENT_CANDIDATE`)
- Deck adaptation: `KS_DECK_LABYRINTH/1.0` in `lib/labyrinth-navigator/`

## Tags indexed per card

- Keywords
- Adinkra symbol (+ significant tokens)
- Element, celestial body, zodiac, numerology (when present)
- Suit name (Wands, Cups, …)

## UI

- **Gallery / immersive viewer / guidebook**: clickable keywords; **Labyrinth navigator** panel lists bearings and peer cards.
- Gallery: selecting a tag filters the grid to cards on that bearing (`labyrinthTagFolded`).

## API (optional, on-disk index)

`GET /api/labyrinth/bearings?q=wisdom`  
`GET /api/labyrinth/bearings?cardId=magician`

Response fields mirror OG naming (`bearing_id`, `label_folded`, `mention_count`) for KaiRis tooling.

## Code

- `lib/labyrinth-navigator/deck-index.ts` — inverted index
- `components/labyrinth-tag-navigator.tsx` — concordance UI

## Related

- `docs/LOCAL-BIBLE-CALIBRATION.md` — map those symbolic threads to your life events over time via KaiRis chat