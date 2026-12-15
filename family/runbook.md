# First Light · living room (family mode)

No Vercel needed. One Mac runs the LAB; everyone else uses a browser on the same Wi‑Fi.

## Quick start (double‑click)

1. In Finder, open the **DinkraAdd** folder → **family** → double‑click **`Start First Light LAB.command`**.
2. Leave the Terminal window open (closing it stops the visit).
3. On **this Mac:** open [http://localhost:3000/first-light](http://localhost:3000/first-light)
4. On **phones/tablets** on the same home Wi‑Fi: use the address Terminal prints (`http://192.168.x.x:3000/first-light`).

## What family does

- Draw **one card**, pick a stance, optional note.
- **Export** saves JSON **on that device** (Downloads). Deck canon is **not** changed (`no_canon_mutation`).

## When something new ships (optional)

In Terminal:

```bash
cd ~/DinkraAdd
git pull origin main
```

Then run **Start First Light LAB** again.

## Troubleshooting

| Problem | Try |
|--------|-----|
| Page won’t load | Same Wi‑Fi? Firewall blocking? Use this Mac’s `localhost` link. |
| “command not found: npm” | Install Node.js LTS from [nodejs.org](https://nodejs.org), then in `~/DinkraAdd` run `npm install` once. |
| Port busy | Quit other Terminal windows running `npm run dev`. |
| `turbopack` / `Jost` font build error | `rm -rf .next` then `npm run build` again (project uses **webpack** for dev/build). |

## Not included in living room mode

Paid membership, Stripe, and full site login still need the public site. This LAB is guest-only and local-first.