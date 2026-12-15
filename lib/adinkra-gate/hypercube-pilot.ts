import { putCell, type DualRecursiveDeck } from "@/lib/adinkra-gate/gatekeeper";
import type { CardMembranePair } from "@/lib/adinkra-gate/diag-membrane";

/** Seed pilot multiverse cells for one card (v0.3 — Fool-first, any card_id). */
export function seedHypercubePilot(deck: DualRecursiveDeck, membranes: CardMembranePair): void {
  const { row, backend_policy_sha } = membranes;
  const card = deck.card_cubes[row.card_id] ?? {
    root_id: row.card_id,
    axis: "card" as const,
    dimension: 4,
    stage_labels: ["54", "42", "26", "27"],
    cells: {},
  };
  if (!deck.card_cubes[row.card_id]) {
    deck.card_cubes[row.card_id] = card;
  }
  putCell(card, "0.0.0.0", row.face_sha256);
  putCell(card, "0.0.0.1", backend_policy_sha);

  const glyphKey = row.adinkra_symbol;
  const glyph = deck.glyph_cubes[glyphKey] ?? {
    root_id: glyphKey,
    axis: "glyph" as const,
    dimension: 4,
    stage_labels: ["54", "42", "26", "27"],
    cells: {},
  };
  if (!deck.glyph_cubes[glyphKey]) {
    deck.glyph_cubes[glyphKey] = glyph;
  }
  putCell(glyph, "0.0.0.0", backend_policy_sha);
  putCell(glyph, "0.0.0.1", row.face_sha256);
}

export function hypercubePilotSummary(deck: DualRecursiveDeck, cardId: string, glyphId: string) {
  const cardCells = Object.keys(deck.card_cubes[cardId]?.cells ?? {}).length;
  const glyphCells = Object.keys(deck.glyph_cubes[glyphId]?.cells ?? {}).length;
  return {
    schema: "ADINKRAROTA_HYPERCUBE_PILOT/0",
    card_id: cardId,
    glyph_id: glyphId,
    card_cell_count: cardCells,
    glyph_cell_count: glyphCells,
  };
}