/** ADINKRAROTA local bible — participant-sovereign calibration (KS / blk8755 lineage). */

export type TenWorldId =
  | "hell"
  | "hunger"
  | "animality"
  | "anger"
  | "humanity"
  | "rapture"
  | "learning"
  | "realization"
  | "bodhisattva"
  | "buddhahood";

export type LifeEventWitness = {
  id: string;
  createdAt: string;
  spreadName: string;
  cardIds: string[];
  readingId?: string;
  worldId: TenWorldId;
  worldLabel: string;
  excerpt: string;
  source: "chat" | "manual" | "seed";
};

export type LocalBibleProfile = {
  schema: "ADINKRAROTA_LOCAL_BIBLE/1.0";
  navigatorRef: "KS-LIVING-TEN-WORLDS-DECK";
  updatedAt: string;
  witnesses: LifeEventWitness[];
  /** cardId → accumulated world weights from witnessed life events */
  cardWorldWeights: Record<string, Partial<Record<TenWorldId, number>>>;
  /** rolling world frequency */
  worldCounts: Partial<Record<TenWorldId, number>>;
  /** seed packages merged into this profile (idempotent on re-import) */
  importedSeedIds?: string[];
};

export const LOCAL_BIBLE_STORAGE_KEY = "adinkrarota-local-bible-v0";