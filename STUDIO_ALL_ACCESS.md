# Studio all-access code

Owners and builders can unlock **every spread** with **no daily caps** using a server-side code.

## Setup (Vercel)

1. **Project → Settings → Environment Variables**
2. Add **`ADINKRAROTA_ALL_ACCESS_CODE`** (Production + Preview): a passphrase only you know. Example shape: `SHORE-ADINKRA-STUDIO-2026` — pick your own.
3. **Redeploy** the project.

Optional: **`ADINKRAROTA_STUDIO_HMAC_SECRET`** — long random string for signing the unlock cookie. If omitted, the all-access code (or service role key) is used.

## Use

1. Sign in at [adinkrarota.3eyecrosstrain.com](https://adinkrarota.3eyecrosstrain.com).
2. Open **`/studio`** or **Portal** (code field at top).
3. Enter the same value as `ADINKRAROTA_ALL_ACCESS_CODE`.
4. Go to **`/reading`** — Celtic, three-card, single, custom (if member) all work.

Unlock lasts **90 days** in that browser (httpOnly cookie). Use **Lock** on Portal to clear.

## Product rules (without studio code)

- **Daily draw** = **single card** only (members: 1/day; guests: 7/year singles).
- **Three-card** and **Celtic Cross**: **one free** each per account, then **membership** for unlimited.