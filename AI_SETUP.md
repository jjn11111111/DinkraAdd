# KaiRis Collaborator (AI readings)

ADINKRAROTA uses the **KaiRis reading engine**—built into the app, no external AI API keys.

## What it powers

- **AI Insight** during readings (members only)
- **Daily wisdom** on the home experience (rate-limited, public)
- **Spin Cycle** strategic insights (members only)

## Setup

**No `GROQ_API_KEY` or other AI env vars are required.**

Ensure Supabase and Stripe are configured as in `.env.example` and `SUPABASE_EMAIL_SETUP.md`. Membership gating still uses Stripe + `profiles.account_type`.

## Models (client-side preference)

| ID | Name | Style |
|----|------|--------|
| `kairis/depth` | KaiRis Depth | Full position-by-position synthesis |
| `kairis/swift` | KaiRis Swift | Concise themes and one contemplation |

Stored in browser `localStorage` under `adinkrarota-ai-settings`.

## Revenue model (unchanged)

- **Guests** — deck, readings, daily wisdom (rate-limited)
- **Members** — AI Insight, Spin Cycle AI, journal sync ($2.22/mo via Stripe)

Removing Groq eliminates per-reading API cost so membership revenue is not eaten by inference bills.

## Test

1. Sign in as a member
2. Open **Reading** → draw cards → **AI Insight**
3. Or open **AI Settings** → **Test connection** (requires member session)
