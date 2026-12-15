import type { CardPolarity, DrawnCard } from "@/lib/card-data";
import type { GateVerifyResponse } from "@/lib/adinkra-gate/verify";

export type FirstLightStance = "accept" | "challenge" | "revise" | "unresolved";

export const FIRST_LIGHT_STANCE_LABELS: Record<FirstLightStance, string> = {
  accept: "Embrace",
  challenge: "Question",
  revise: "Revise",
  unresolved: "Hold open",
};

export const FIRST_LIGHT_WELCOMING_LAW = {
  no_canon_mutation: true as const,
  carry_sentence:
    "The cards offer perspectives. You bring the meaning. The journey remains yours.",
};

export type FirstLightEncounterExport = {
  format: "adinkrarota-first-light-encounter-v0";
  tier: "LAB · guest · local only";
  exported_at: string;
  card_id: string;
  polarity: CardPolarity;
  adinkra_symbol: string;
  authored_interpretation: string;
  participant_stance: FirstLightStance | null;
  participant_note: string;
  welcoming_law: typeof FIRST_LIGHT_WELCOMING_LAW;
  /** Coin-layer shores, diag, and hypercube gate seals (fail-closed when diag ≠ OK). */
  gatekeeper?: Pick<
    GateVerifyResponse,
    | "diag_verdict"
    | "gates_open"
    | "parent_sha256"
    | "shores"
    | "wire"
    | "card_gate"
    | "glyph_gate"
    | "commute_binding_sha"
    | "hypercube_pilot"
  >;
};

export function buildFirstLightEncounterExport(input: {
  card: DrawnCard;
  authoredInterpretation: string;
  stance: FirstLightStance | null;
  note: string;
  gatekeeper?: FirstLightEncounterExport["gatekeeper"];
}): FirstLightEncounterExport {
  return {
    format: "adinkrarota-first-light-encounter-v0",
    tier: "LAB · guest · local only",
    exported_at: new Date().toISOString(),
    card_id: input.card.id,
    polarity: input.card.polarity,
    adinkra_symbol: input.card.adinkraSymbol,
    authored_interpretation: input.authoredInterpretation,
    participant_stance: input.stance,
    participant_note: input.note.trim(),
    welcoming_law: FIRST_LIGHT_WELCOMING_LAW,
    gatekeeper: input.gatekeeper,
  };
}

export function firstLightEncounterFilename(cardId: string, exportedAt: string): string {
  const ts = exportedAt.replace(/[:.]/g, "-");
  return `adinkrarota-encounter-${cardId}-${ts}.json`;
}

export function downloadFirstLightEncounter(payload: FirstLightEncounterExport): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = firstLightEncounterFilename(payload.card_id, payload.exported_at);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}