import { sha256Bytes, sha256Canonical } from "@/lib/adinkra-gate/crypto";
import type { FirstLightStance } from "@/lib/first-light-encounter";
import {
  cardGate,
  commuteBindingSha,
  createDeck,
  glyphGate,
  type DualRecursiveDeck,
  type GatekeeperSeal,
} from "@/lib/adinkra-gate/gatekeeper";
import type { MappingRow } from "@/lib/adinkra-gate/manifest";

export const INTERFACE_ORDER_VERSION = "v1";
export const PRODUCT_HEAD_PRIMARY78 = "84cecc0fe94b3ede314b7812d3e393b3de7baeda";

export type DiagVerdict =
  | "OK"
  | "DRIFT"
  | "NON_CONGRUENT"
  | "HOLD_THERAPEUTIC"
  | "REJECT";

export type CardMembranePair = {
  row: MappingRow;
  backend_policy_sha: string;
  interface_order_version: string;
};

export type EncounterSlice = {
  card_id: string;
  stance: FirstLightStance | null;
  no_canon_mutation: boolean;
  therapeutic_claim: boolean;
};

export function cardMembraneFromRow(
  row: MappingRow,
  productHead = PRODUCT_HEAD_PRIMARY78,
): CardMembranePair {
  const policy = {
    interface_order: INTERFACE_ORDER_VERSION,
    mapping_set_id: row.mapping_set_id,
    card_id: row.card_id,
    adinkra_symbol: row.adinkra_symbol,
    product_head: productHead,
    synthesis_excluded: true,
    allowed_repair_phases: ["propose", "authorize", "execute", "verify", "close"],
  };
  return {
    row,
    backend_policy_sha: sha256Canonical(policy),
    interface_order_version: INTERFACE_ORDER_VERSION,
  };
}

export function tarotBindingSha(row: MappingRow): string {
  return sha256Bytes(`tarot|${row.card_id}|${row.face_sha256}|${row.tarot_name}`);
}

export function adinkraBindingSha(row: MappingRow): string {
  return sha256Bytes(`adinkra|${row.card_id}|${row.adinkra_symbol}|${row.mapping_set_id}`);
}

function congruentEncounter(enc: EncounterSlice, row: MappingRow): boolean {
  return enc.card_id === row.card_id && enc.no_canon_mutation;
}

export function diagMembrane(
  membranes: CardMembranePair,
  enc: EncounterSlice,
  tarotOverrideSha?: string | null,
): DiagVerdict {
  if (enc.therapeutic_claim) return "HOLD_THERAPEUTIC";
  if (!congruentEncounter(enc, membranes.row)) return "NON_CONGRUENT";
  const tSha = tarotOverrideSha || tarotBindingSha(membranes.row);
  const aSha = adinkraBindingSha(membranes.row);
  if (tarotOverrideSha && tarotOverrideSha !== tarotBindingSha(membranes.row)) {
    return "DRIFT";
  }
  if (!aSha || !tSha) return "REJECT";
  return "OK";
}

export type GateWithDiagResult = {
  diag: DiagVerdict;
  cardSeal: GatekeeperSeal | null;
  glyphSeal: GatekeeperSeal | null;
  commute_binding_sha: string | null;
};

export function gateWithDiag(
  deck: DualRecursiveDeck,
  membranes: CardMembranePair,
  enc: EncounterSlice,
  opts: {
    parent_sha256: string;
    shore_role: string;
    branch_id: string;
    phase_seed?: number;
  },
): GateWithDiagResult {
  const diag = diagMembrane(membranes, enc);
  if (diag !== "OK") {
    return { diag, cardSeal: null, glyphSeal: null, commute_binding_sha: null };
  }
  const gateOpts = {
    parent_sha256: opts.parent_sha256,
    shore_role: opts.shore_role,
    branch_id: opts.branch_id,
    phase_seed: opts.phase_seed ?? 0,
  };
  const cardSeal = cardGate(deck, membranes.row.card_id, gateOpts);
  const glyphSeal = glyphGate(deck, membranes.row.adinkra_symbol, {
    ...gateOpts,
    phase_seed: gateOpts.phase_seed ?? 0,
  });
  const commute = commuteBindingSha(
    cardSeal,
    glyphSeal,
    `card-membrane|${membranes.row.card_id}`,
  );
  return { diag, cardSeal, glyphSeal, commute_binding_sha: commute };
}

export function buildNucShores(row: MappingRow, tarotText: string, adinkraText: string) {
  return {
    tarot_shore: { layer: "tarot_traditional" as const, text: tarotText },
    adinkra_shore: {
      layer: "adinkra_documented" as const,
      symbol: row.adinkra_symbol,
      text: adinkraText,
    },
    synthesis_excluded: true as const,
  };
}

export function wireSummary(membranes: CardMembranePair, diag: DiagVerdict) {
  return {
    card_id: membranes.row.card_id,
    face_sha256: membranes.row.face_sha256,
    adinkra_symbol: membranes.row.adinkra_symbol,
    backend_policy_sha: membranes.backend_policy_sha,
    interface_order: membranes.interface_order_version,
    diag_verdict: diag,
    synthesis_excluded: true,
  };
}

export function runGatePipeline(
  row: MappingRow,
  enc: EncounterSlice,
  deck: DualRecursiveDeck,
  opts: {
    parent_sha256: string;
    shore_role: string;
    branch_id: string;
    phase_seed?: number;
    tarot_text: string;
    adinkra_text: string;
  },
) {
  const membranes = cardMembraneFromRow(row);
  const gate = gateWithDiag(deck, membranes, enc, opts);
  const shores = buildNucShores(row, opts.tarot_text, opts.adinkra_text);
  return {
    membranes,
    ...gate,
    shores,
    wire: wireSummary(membranes, gate.diag),
  };
}

export { createDeck };