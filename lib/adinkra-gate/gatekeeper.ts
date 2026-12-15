import { sha256Bytes, sha256Canonical } from "@/lib/adinkra-gate/crypto";

export const HYPERCUBE_GATE_SCHEMA = "ADINKRAROTA_HYPERCUBE_GATE/0" as const;
export const DEFAULT_DIMENSION = 4;
export const JANUS_STAGE_LABELS = ["54", "42", "26", "27"] as const;

export type GatekeeperSealDict = {
  schema: typeof HYPERCUBE_GATE_SCHEMA;
  compression_lock_sha: string;
  projection_key_sha: string;
  shore_role: string;
  branch_id: string;
  binding_sha: string;
};

export class GatekeeperSeal {
  constructor(
    public readonly compression_lock_sha: string,
    public readonly projection_key_sha: string,
    public readonly shore_role: string,
    public readonly branch_id: string,
  ) {}

  get binding_sha(): string {
    return sha256Bytes(
      `${this.compression_lock_sha}|${this.projection_key_sha}|${this.shore_role}|${this.branch_id}`,
    );
  }

  asDict(): GatekeeperSealDict {
    return {
      schema: HYPERCUBE_GATE_SCHEMA,
      compression_lock_sha: this.compression_lock_sha,
      projection_key_sha: this.projection_key_sha,
      shore_role: this.shore_role,
      branch_id: this.branch_id,
      binding_sha: this.binding_sha,
    };
  }
}

export type HyperCubeRoot = {
  root_id: string;
  axis: "card" | "glyph";
  dimension: number;
  stage_labels: readonly string[];
  cells: Record<string, string>;
};

export type DualRecursiveDeck = {
  deck_id: string;
  card_cubes: Record<string, HyperCubeRoot>;
  glyph_cubes: Record<string, HyperCubeRoot>;
};

export function createDeck(deckId = "primary-78"): DualRecursiveDeck {
  return { deck_id: deckId, card_cubes: {}, glyph_cubes: {} };
}

function cardRoot(deck: DualRecursiveDeck, cardId: string): HyperCubeRoot {
  if (!deck.card_cubes[cardId]) {
    deck.card_cubes[cardId] = {
      root_id: cardId,
      axis: "card",
      dimension: DEFAULT_DIMENSION,
      stage_labels: JANUS_STAGE_LABELS,
      cells: {},
    };
  }
  return deck.card_cubes[cardId];
}

function glyphRoot(deck: DualRecursiveDeck, glyphId: string): HyperCubeRoot {
  if (!deck.glyph_cubes[glyphId]) {
    deck.glyph_cubes[glyphId] = {
      root_id: glyphId,
      axis: "glyph",
      dimension: DEFAULT_DIMENSION,
      stage_labels: JANUS_STAGE_LABELS,
      cells: {},
    };
  }
  return deck.glyph_cubes[glyphId];
}

export function putCell(root: HyperCubeRoot, address: string, cellSha256: string): void {
  root.cells[address] = cellSha256;
}

export function deriveProjectionKeySha(
  parentSha256: string,
  gateSubject: string,
  phaseSeed: number,
): string {
  return sha256Bytes(`projection|${parentSha256}|${gateSubject}|${phaseSeed}`);
}

export function deriveCompressionLockSha(cellMap: Record<string, string>): string {
  return sha256Canonical({ cells: cellMap });
}

export function cardGate(
  deck: DualRecursiveDeck,
  cardId: string,
  opts: {
    parent_sha256: string;
    shore_role: string;
    branch_id: string;
    phase_seed?: number;
  },
): GatekeeperSeal {
  const { parent_sha256, shore_role, branch_id, phase_seed = 0 } = opts;
  if (!parent_sha256 || !shore_role || !branch_id) {
    throw new PermissionError("gatekeeper: missing binding material");
  }
  const root = cardRoot(deck, cardId);
  const lock = deriveCompressionLockSha(root.cells);
  const proj = deriveProjectionKeySha(parent_sha256, `card:${cardId}`, phase_seed);
  return new GatekeeperSeal(lock, proj, shore_role, branch_id);
}

export function glyphGate(
  deck: DualRecursiveDeck,
  glyphId: string,
  opts: {
    parent_sha256: string;
    shore_role: string;
    branch_id: string;
    phase_seed: number;
  },
): GatekeeperSeal {
  const { parent_sha256, shore_role, branch_id, phase_seed } = opts;
  if (!parent_sha256 || !shore_role || !branch_id) {
    throw new PermissionError("gatekeeper: missing binding material");
  }
  const root = glyphRoot(deck, glyphId);
  const lock = deriveCompressionLockSha(root.cells);
  const proj = deriveProjectionKeySha(parent_sha256, `glyph:${glyphId}`, phase_seed);
  return new GatekeeperSeal(lock, proj, shore_role, branch_id);
}

export function commuteBindingSha(
  cardSeal: GatekeeperSeal,
  glyphSeal: GatekeeperSeal,
  commuteSalt: string,
): string {
  const pair = [cardSeal.binding_sha, glyphSeal.binding_sha].sort();
  return sha256Bytes(`commute|${pair[0]}|${pair[1]}|${commuteSalt}`);
}

class PermissionError extends Error {
  name = "PermissionError";
}