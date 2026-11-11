/**
 * Public brand and UI copy — single source of truth.
 * Guidebook card entries (lib/guidebook-data.ts) stay expanded; only shell copy lives here.
 */

export const CANONICAL_SITE_URL = "https://adinkrarota.3eyecrosstrain.com";

export const SITE_NAME = "ADINKRAROTA";

export const FUSION_HEADLINE =
  "Tarot and Adinkra as error-correcting wisdom";

/** Short — hero, metadata, gates. */
export const FUSION_TAGLINE =
  "Two faces, one coin—Tarot and Adinkra correct each other like redundant codes in physics and in the Akan tradition.";

/** Pricing / about — one paragraph max. */
export const FUSION_BLURB =
  "West African Adinkra and traditional Tarot each carry meaning alone; together they confirm what either might miss. Explore free. Members unlock KaiRis readings and Spin Cycle.";

export const MEMBER_PROMISE =
  "Full spreads, Spin Cycle, and KaiRis readings from this deck—not generic AI tarot.";

export const MEMBER_UPSELL =
  "Full spreads, KaiRis Collaborator, Spin Cycle, journal — $2.22/month.";

export const GUEST_PITCH =
  "Gallery, guidebook, daily wisdom, and limited readings—free.";

/** Hero · one job on first screen */
export const HOME_INSTRUMENT_LINE =
  "Draw a spread from this deck—or wander the gallery and guidebook first.";

/** Gallery / nodal pairing */
export const COIN_PAIRING_LINE =
  "Each card is one node: Tarot obverse, Adinkra reverse—same coin, two faces of one archetype.";

export const VIEWER_EPISTEMIC_LABELS = {
  tarotObverse: "Obverse · Tarot archetype",
  adinkraReverse: "Reverse · Adinkra symbol",
  mintedFusion: "Minted · ADINKRAROTA fusion",
  experientialLight: "Light face · upright lead",
  experientialShadow: "Shadow face · reversed lead",
} as const;

export const GALLERY_ANCHOR_READING = "Reading with this card";
export const GALLERY_THREE_WITH_CARD = "Three-card spread · this card in Present";

export const KAIRIS_ONE_LINER =
  "KaiRis weaves your spread from this deck's guidebook—no outside AI, no made-up symbols.";

export const CULTURAL_ATTRIBUTION =
  "Adinkra symbols come from the Akan people of Ghana and Côte d'Ivoire—we honor that lineage.";

export const FOOTER_LINE =
  "ADINKRAROTA — redundant wisdom for clearer insight.";

export const HOME_FEATURES = [
  {
    title: "78 fusions",
    description: "Major and Minor Arcana, each paired with an Adinkra symbol.",
    symbol: "A",
  },
  {
    title: "Two faces, one node",
    description:
      "Tarot and Adinkra share one nodal identity; light and shadow are the experiential flip—integration, not good versus bad.",
    symbol: "N",
  },
  {
    title: "Readings",
    description: "Single card to Celtic Cross. Members: custom spreads and journal.",
    symbol: "S",
  },
  {
    title: "Spin Cycle",
    description: "Name the polarity in your situation; map strategy to the week ahead.",
    symbol: "+",
  },
] as const;

/** Homepage “why” block — depth lives in Guidebook → Error-Correcting Wisdom. */
export const HOME_WHY_TITLE = "Why two systems?";
export const HOME_WHY_BODY =
  "Physicist Sylvester James Gates found error-correcting codes inside supersymmetry equations—and named those shapes Adinkra. This deck pairs that idea with living Akan symbolism and Tarot archetypes: when both point the same way, trust the signal.";
export const HOME_WHY_QUOTE =
  "Tarot plus Adinkra is a redundant wisdom system—the combined message is sturdier than either alone.";
export const HOME_GUIDEBOOK_CTA =
  "Full introduction, symbol essays, and every card's expanded meaning are in the Guidebook.";

export const GUIDEBOOK_INDEX_BLURB =
  "All 78 cards with full Tarot–Adinkra write-ups. Start with Introduction or Error-Correcting Wisdom for the deep dive.";

export const SPIN_CYCLE_INTRO =
  "Name a situation, map its two poles, layer in birth keys and current sky — find a neutral center you can use this week.";

export const SPIN_CYCLE_PUBLIC_GATE =
  "Interactive Spin Cycle is for members ($2.22/mo). Explore the method below with the sample case study.";

export const CUSTOM_SPREADS_DEVICE_NOTE =
  "Custom spreads save on this device. Export JSON to back up or move them.";

export const DECK_WAITLIST_EMAIL = "support@adinkrarota.com";

export const FUTURE_OFFERINGS = [
  {
    id: "practitioner",
    name: "Practitioner",
    status: "Soon",
    description: "Advanced Spin Cycle packs and journal export.",
  },
  {
    id: "deck-companion",
    name: "Deck Companion PDF",
    status: "Soon",
    description: "Print-ready companion to the physical deck.",
  },
  {
    id: "physical-deck",
    name: "Physical Deck",
    status: "In development",
    description: "Join the list: support@adinkrarota.com",
  },
] as const;
