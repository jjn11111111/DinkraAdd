import type { CardType } from "@/lib/card-data";
import snapshotJson from "./data/deck-snapshot-v0.json";
import {
  DEFAULT_MAPPING_SET_ID,
  type CardMappingRow,
  type DeckSnapshotV0,
  type SnapshotCardRecord,
} from "./types-v0";

const snapshot = snapshotJson as DeckSnapshotV0;

/** Opt-in · default off → identical legacy behavior */
export function isProvenanceAdapterEnabled(): boolean {
  return process.env.ADINKRAROTA_PROVENANCE_ADAPTER === "1";
}

function mappingId(mappingSetId: string, cardId: string): string {
  return `${mappingSetId}::${cardId}`;
}

function rowFromSnapshot(
  record: SnapshotCardRecord,
): CardMappingRow {
  return {
    mapping_id: mappingId(record.adinkra.mapping_set_id, record.id),
    mapping_set_id: record.adinkra.mapping_set_id,
    card_id: record.id,
    relationship: record.adinkra.relationship,
    adinkra_symbol_name: record.adinkra.symbol_name,
    documented_meaning: record.adinkra.documented_meaning,
    artist_interpretation: record.adinkra.artist_interpretation,
    tarot_traditional: record.tarot.traditional_meaning,
    synthesis: record.meanings.synthesis,
  };
}

const primaryByCardId = new Map<string, SnapshotCardRecord>();
const mappingsByKey = new Map<string, CardMappingRow>();

for (const record of snapshot.cards) {
  primaryByCardId.set(record.id, record);
  const key = `${record.adinkra.mapping_set_id}:${record.id}`;
  mappingsByKey.set(key, rowFromSnapshot(record));
}

export function getSnapshotMeta(): Pick<
  DeckSnapshotV0,
  "schema_version" | "deck_id" | "exported_at" | "product_head" | "mapping_sets"
> {
  return {
    schema_version: snapshot.schema_version,
    deck_id: snapshot.deck_id,
    exported_at: snapshot.exported_at,
    product_head: snapshot.product_head,
    mapping_sets: snapshot.mapping_sets,
  };
}

export function getCardMapping(
  cardId: string,
  mappingSetId: string = DEFAULT_MAPPING_SET_ID,
): CardMappingRow | undefined {
  return mappingsByKey.get(`${mappingSetId}:${cardId}`);
}

export function listMappingSets() {
  return snapshot.mapping_sets;
}

function legacyStringsFromRow(
  row: CardMappingRow,
  record: SnapshotCardRecord,
): {
  adinkraMeaning: string;
  tarotMeaning: string;
  fusedInterpretation: string;
  adinkraSymbol: string;
} {
  const adinkraMeaning =
    row.documented_meaning?.text?.trim() ||
    record.legacy_adapter.adinkraMeaning;
  const tarotMeaning =
    row.tarot_traditional?.text?.trim() || record.legacy_adapter.tarotMeaning;
  const fusedInterpretation =
    row.synthesis?.text?.trim() || record.legacy_adapter.fusedInterpretation;

  return {
    adinkraSymbol: row.adinkra_symbol_name,
    adinkraMeaning,
    tarotMeaning,
    fusedInterpretation,
  };
}

/**
 * Overlay provenance text onto an existing CardType.
 * Identity fields (id, number, suit, imageUrl, keywords, …) are never changed.
 */
export function applyProvenanceOverlay(
  base: CardType,
  mappingSetId: string = DEFAULT_MAPPING_SET_ID,
): CardType {
  if (!isProvenanceAdapterEnabled()) return base;

  const record = primaryByCardId.get(base.id);
  const row = getCardMapping(base.id, mappingSetId);
  if (!record || !row) return base;

  const legacy = legacyStringsFromRow(row, record);

  return {
    ...base,
    adinkraSymbol: legacy.adinkraSymbol,
    adinkraMeaning: legacy.adinkraMeaning,
    tarotMeaning: legacy.tarotMeaning,
    fusedInterpretation: legacy.fusedInterpretation,
  };
}

export function layersUsedForMapping(row: CardMappingRow): string[] {
  const layers: string[] = [];
  if (row.documented_meaning?.text) layers.push("adinkra_documented");
  if (row.tarot_traditional?.text) layers.push("tarot_traditional");
  if (row.artist_interpretation?.text) layers.push("artist_interpretation");
  if (row.synthesis?.text) layers.push("adinkra_tarot_synthesis");
  return layers;
}

export interface BaselineValidationResult {
  ok: boolean;
  cardIdsInSnapshot: number;
  errors: string[];
  warnings: string[];
}

/** Acceptance gate: 1:1 legacy ids ↔ snapshot primary mapping */
export function validateProvenanceBaseline(
  legacyIds: readonly string[],
): BaselineValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const snapIds = new Set(snapshot.cards.map((c) => c.id));
  const legacySet = new Set(legacyIds);

  for (const id of legacySet) {
    if (!snapIds.has(id)) {
      errors.push(`missing snapshot for card id: ${id}`);
    }
  }
  for (const id of snapIds) {
    if (!legacySet.has(id)) {
      errors.push(`snapshot id not in legacy deck: ${id}`);
    }
  }

  for (const record of snapshot.cards) {
    const row = getCardMapping(record.id, record.adinkra.mapping_set_id);
    if (!row) {
      errors.push(`missing mapping row for ${record.id}`);
    }
    const basePath = record.assets.face_image;
    if (basePath && !basePath.startsWith("/images/")) {
      warnings.push(`${record.id}: unexpected asset path ${basePath}`);
    }
    for (const block of [
      record.adinkra.documented_meaning,
      record.tarot.traditional_meaning,
      record.meanings.synthesis,
    ]) {
      if (block.sources?.length) {
        for (const s of block.sources) {
          if (!s.citation?.trim() && !s.url?.trim()) {
            warnings.push(
              `${record.id}: source entry has kind=${s.kind} but no citation/url`,
            );
          }
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    cardIdsInSnapshot: snapshot.cards.length,
    errors,
    warnings,
  };
}
