/**
 * Public brand, canonical URL, and offering copy — single source of truth.
 */

/** Production front door. Set NEXT_PUBLIC_BASE_URL to this on Vercel. */
export const CANONICAL_SITE_URL = "https://adinkrarota.3eyecrosstrain.com";

export const SITE_NAME = "ADINKRAROTA";

export const FUSION_HEADLINE =
  "Tarot and Adinkra as error-correcting wisdom";

export const FUSION_SUBHEAD =
  "Two distinct symbol systems—West African Adinkra and traditional Tarot—speak the same message twice so insight lands clearer than either alone. Physics calls this redundancy; ancestors encoded it in symbol long before the math caught up.";

/** One-line member promise (pricing, checkout, welcome). */
export const MEMBER_PROMISE =
  "Full readings, Spin Cycle strategy, and KaiRis interpretations of the Adinkrarota system—not generic AI tarot.";

/** Shorter upsell for gates and portal cards. */
export const MEMBER_UPSELL =
  "Full spreads, KaiRis Collaborator, Spin Cycle, and reading journal — $2.22/month. Cancel anytime.";

export const GUEST_PITCH =
  "Explore the 78-card fusion free: gallery, guidebook, daily wisdom, and limited readings.";

export const KAIRIS_DIFFERENTIATOR =
  "KaiRis Collaborator weaves your spread from this deck's fused guidebook—on-brand, no hallucinated symbols, no per-reading API bill.";

/** Roadmap tiers (not yet in Stripe). */
export const FUTURE_OFFERINGS = [
  {
    id: "practitioner",
    name: "Practitioner",
    status: "Coming soon",
    description:
      "Deeper Spin Cycle packs, exportable reading journal, and early access to spread templates.",
  },
  {
    id: "deck-companion",
    name: "Deck Companion PDF",
    status: "Coming soon",
    description:
      "Print-ready guide to all 78 fusions—companion to the physical Adinkrarota deck.",
  },
  {
    id: "physical-deck",
    name: "Physical Deck",
    status: "In development",
    description:
      "The full 78-card Adinkrarota deck. Join the list at support@adinkrarota.com.",
  },
] as const;
