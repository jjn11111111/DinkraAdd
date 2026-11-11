/**
 * Nodal graph types (LAB architecture · optional in product).
 * See KaiRis-Lab: 2026-11-10_ADINKRAROTA_Nodal-Identity-Coin-Pairing_LAB_v0.md
 */

export function nodalIdFromCardId(cardId: string, suit: string): string {
  const safe = cardId.replace(/[^a-z0-9-]/g, "-");
  const arcana = suit === "major" ? "major" : `minor.${suit}`;
  return `node.${arcana}.${safe}`;
}

export interface EpistemicFace {
  face: "tarot" | "adinkra";
  layer: string;
  short: string;
}

export interface NodalCoinNode {
  nodal_id: string;
  card_id: string;
  epistemic_coin: {
    obverse: EpistemicFace & { archetype_note?: string };
    reverse: EpistemicFace & { symbol?: string };
  };
  experiential_coin?: {
    light: { lead: string };
    shadow: { lead: string };
  };
  mint: { text: string };
}
