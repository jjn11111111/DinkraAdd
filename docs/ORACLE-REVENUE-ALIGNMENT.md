# ADINKRAROTA · Online oracle · revenue alignment

**App:** DinkraAdd (`jjn11111111/dinkraadd`)  
**Deploy cousin:** https://adinkrarota.3eyecrosstrain.com/gallery  
**Cenacle spec lane:** `LS-GP-ADDON-BOUNDARY-v1` — deck/oracle **optional upgrade**, never bundled into core LS/GP enrollment.

## Forward-facing funnel (current code)

| Stage | Surface | Monetization |
|-------|---------|----------------|
| **1 · Intro** | Home `HeroSection` — dual portal wheels | Brand + trust · free |
| **2 · Try** | Gallery · single-card draw · guest reading cap | Hook (`GUEST_YEARLY_READINGS`) |
| **3 · Deepen** | Reading · spreads · guidebook | Member upsell on gate |
| **4 · Premium oracle** | Spin Cycle · AI insight · journal (`/portal`) | **Stripe** `monthly-membership` ($2.22/mo in `lib/products.ts`) |
| **5 · Return** | Daily wisdom · saved readings | Retention |

**Revenue generator** in product terms = **membership** unlocking Spin Cycle, extended spreads, KaiRis Collaborator (deck-tuned AI), and journal — not clinical therapeutic claims (Bro6 **HOLD**).

## Graphics direction (Dec 2026)

- **Keep:** counter-rotating dual wheel on home (signature “ROTAS” moment).
- **Reuse:** `PortalDualWheel` on Spin Cycle header (member premium lane).
- **Clarity:** `deck-art-clarity` on card thumbnails; jewel tokens + cosmic mist saturation in `globals.css`.
- **Next (optional):** immersive viewer · pricing hero · auth welcome — same wheel + clarity filters.

## Cenacle cousins (not shipped in this repo yet)

| Spec | Role |
|------|------|
| `ADINKRAROTA-CARD-DUAL-MEMBRANE-v0` | Tarot obverse + Adinkra backend + `interfaceOrder` fringe |
| `DINKRAROTA-FIRST-LIGHT-ENCOUNTER-v0` | LAB `/first-light` on local M2 (not in this git tree) |
| `MODEMAGICK` | Stance → church mode (future encounter polish) |

Implementation on gallery remains **oracle + witness semantics** until card `policy_sha` / DIAG gate ships from cenacle packages.

## Local dev

```bash
npm install
npm run dev
```

Home: dual wheels · **Begin Reading** / **Explore** · **Spin Cycle** (member gate on full flow).