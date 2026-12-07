import type { LifeEventWitness, LocalBibleProfile, TenWorldId } from "@/lib/local-bible/types";

export type LocalBibleSeedWitnessTemplate = {
  id: string;
  worldId: TenWorldId;
  spreadName: string;
  cardIds: string[];
  excerpt: string;
};

export type LocalBibleSeed = {
  schema: "ADINKRAROTA_LOCAL_BIBLE_SEED/1.0";
  seedId: string;
  label?: string;
  provenance?: Record<string, string>;
  cardWorldWeights?: LocalBibleProfile["cardWorldWeights"];
  worldCounts?: LocalBibleProfile["worldCounts"];
  templateWitnesses?: LocalBibleSeedWitnessTemplate[];
};

export type LocalBibleImportMode = "merge" | "replace";

export type LocalBibleImportResult =
  | { ok: true; seedId: string; addedWitnesses: number; skipped: boolean }
  | { ok: false; error: string };

export function witnessFromSeedTemplate(
  template: LocalBibleSeedWitnessTemplate,
  worldLabel: string,
): LifeEventWitness {
  return {
    id: template.id,
    createdAt: new Date(0).toISOString(),
    spreadName: template.spreadName,
    cardIds: template.cardIds,
    worldId: template.worldId,
    worldLabel,
    excerpt: template.excerpt.slice(0, 400),
    source: "seed",
  };
}