/** Provenance model v0.1.0 · schema pin HOLD · architecture ACK */

export const PROVENANCE_SCHEMA_VERSION = "0.1.0" as const;

export const DEFAULT_MAPPING_SET_ID = "adinkrarota-primary-78" as const;

/**
 * INVARIANT: mapping identity ≠ card identity.
 * `card_id` is stable deck identity; mappings version Adinkra links and meaning layers
 * under `mapping_set_id` without rewriting history or re-keying cards.
 */
export type MeaningLayer =
  | "adinkra_documented"
  | "tarot_traditional"
  | "artist_interpretation"
  | "adinkra_tarot_synthesis";

export type SourceKind =
  | "scholarly"
  | "oral_tradition"
  | "author"
  | "guidebook"
  | "other";

export interface ProvenanceSource {
  kind: SourceKind;
  citation?: string;
  url?: string;
}

export interface ProvenanceBlock {
  layer: MeaningLayer;
  text: string;
  sources?: ProvenanceSource[];
}

export interface MappingSetMeta {
  mapping_set_id: string;
  label: string;
  status: "primary" | "alternate" | "deprecated" | "draft";
  author?: string;
  effective_from?: string;
}

/** Unique mapping row: independent of card identity */
export interface CardMappingRow {
  mapping_id: string;
  mapping_set_id: string;
  card_id: string;
  relationship: "correspondence" | "analogy" | "synthesis" | "alternate_reading";
  adinkra_symbol_name: string;
  documented_meaning?: ProvenanceBlock;
  artist_interpretation?: ProvenanceBlock;
  tarot_traditional?: ProvenanceBlock;
  synthesis?: ProvenanceBlock;
}

export interface DeckSnapshotV0 {
  schema_version: typeof PROVENANCE_SCHEMA_VERSION;
  deck_id: string;
  exported_at: string;
  product_head?: string;
  mapping_sets: MappingSetMeta[];
  cards: SnapshotCardRecord[];
}

/** Snapshot wire format (v0 export); maps 1:1 to mapping row + identity */
export interface SnapshotCardRecord {
  id: string;
  tarot: {
    arcana: string;
    suit: string;
    name: string;
    number: number | string;
    traditional_meaning: ProvenanceBlock;
  };
  adinkra: {
    symbol_name: string;
    mapping_set_id: string;
    relationship: CardMappingRow["relationship"];
    documented_meaning: ProvenanceBlock;
    artist_interpretation?: ProvenanceBlock;
  };
  meanings: {
    synthesis: ProvenanceBlock;
    keywords?: string[];
  };
  assets: {
    face_image: string;
    sha256?: string;
  };
  legacy_adapter: {
    adinkraMeaning: string;
    tarotMeaning: string;
    fusedInterpretation: string;
  };
}
