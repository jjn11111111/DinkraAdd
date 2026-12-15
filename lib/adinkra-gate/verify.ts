import {
  cardMembraneFromRow,
  createDeck,
  gateWithDiag,
  buildNucShores,
  wireSummary,
  type DiagVerdict,
} from "@/lib/adinkra-gate/diag-membrane";
import {
  hypercubePilotSummary,
  seedHypercubePilot,
} from "@/lib/adinkra-gate/hypercube-pilot";
import type { GatekeeperSealDict } from "@/lib/adinkra-gate/gatekeeper";
import { defaultParentSha256, getMappingRow } from "@/lib/adinkra-gate/manifest";
import type { FirstLightStance } from "@/lib/first-light-encounter";

export type GateVerifyRequest = {
  card_id: string;
  branch_id: string;
  shore_role?: string;
  parent_sha256?: string;
  phase_seed?: number;
  stance?: FirstLightStance | null;
  therapeutic_claim?: boolean;
  tarot_shore_text?: string;
  adinkra_shore_text?: string;
};

export type NucShores = ReturnType<typeof buildNucShores>;
export type WireSummary = ReturnType<typeof wireSummary>;

export type GateVerifyResponse = {
  schema: "ADINKRAROTA_GATE_VERIFY/0";
  diag_verdict: DiagVerdict;
  gates_open: boolean;
  parent_sha256: string;
  shores: NucShores;
  wire: WireSummary;
  card_gate: GatekeeperSealDict | null;
  glyph_gate: GatekeeperSealDict | null;
  commute_binding_sha: string | null;
  hypercube_pilot: ReturnType<typeof hypercubePilotSummary>;
  error?: string;
};

function defaultShoreText(cardId: string, tarotName: string, symbol: string) {
  return {
    tarot: `${tarotName} (${cardId}) · tarot traditional shore · synthesis excluded`,
    adinkra: `${symbol} · documented Adinkra shore · synthesis excluded`,
  };
}

export function verifyGate(body: GateVerifyRequest): GateVerifyResponse {
  const parent = body.parent_sha256 ?? defaultParentSha256();
  const row = getMappingRow(body.card_id);
  if (!row) {
    return {
      schema: "ADINKRAROTA_GATE_VERIFY/0",
      diag_verdict: "REJECT",
      gates_open: false,
      parent_sha256: parent,
      shores: {
        tarot_shore: { layer: "tarot_traditional", text: "" },
        adinkra_shore: { layer: "adinkra_documented", symbol: "", text: "" },
        synthesis_excluded: true,
      },
      wire: {
        card_id: body.card_id,
        face_sha256: "",
        adinkra_symbol: "",
        backend_policy_sha: "",
        interface_order: "v1",
        diag_verdict: "REJECT",
        synthesis_excluded: true,
      },
      card_gate: null,
      glyph_gate: null,
      commute_binding_sha: null,
      hypercube_pilot: hypercubePilotSummary(createDeck(), body.card_id, ""),
      error: "unknown card_id",
    };
  }

  const shoresDefault = defaultShoreText(row.card_id, row.tarot_name, row.adinkra_symbol);
  const tarotText = body.tarot_shore_text ?? shoresDefault.tarot;
  const adinkraText = body.adinkra_shore_text ?? shoresDefault.adinkra;

  const deck = createDeck();
  const membranes = cardMembraneFromRow(row);
  seedHypercubePilot(deck, membranes);

  const enc = {
    card_id: body.card_id,
    stance: body.stance ?? null,
    no_canon_mutation: true as const,
    therapeutic_claim: body.therapeutic_claim ?? false,
  };

  const gate = gateWithDiag(deck, membranes, enc, {
    parent_sha256: parent,
    shore_role: body.shore_role ?? "witness",
    branch_id: body.branch_id,
    phase_seed: body.phase_seed ?? 0,
  });

  return {
    schema: "ADINKRAROTA_GATE_VERIFY/0",
    diag_verdict: gate.diag,
    gates_open: gate.diag === "OK",
    parent_sha256: parent,
    shores: buildNucShores(row, tarotText, adinkraText),
    wire: wireSummary(membranes, gate.diag),
    card_gate: gate.cardSeal?.asDict() ?? null,
    glyph_gate: gate.glyphSeal?.asDict() ?? null,
    commute_binding_sha: gate.commute_binding_sha,
    hypercube_pilot: hypercubePilotSummary(deck, row.card_id, row.adinkra_symbol),
  };
}