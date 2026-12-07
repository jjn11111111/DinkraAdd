import bundledFieldBibleSeed from "@/lib/local-bible/data/field-bible-deck-seed-v0.json";
import {
  loadLocalBibleProfile,
  saveLocalBibleProfile,
} from "@/lib/local-bible/calibration-client";
import { getWorldDef } from "@/lib/local-bible/ten-worlds";
import type {
  LifeEventWitness,
  LocalBibleProfile,
  TenWorldId,
} from "@/lib/local-bible/types";
import {
  type LocalBibleImportMode,
  type LocalBibleImportResult,
  type LocalBibleSeed,
  witnessFromSeedTemplate,
} from "@/lib/local-bible/seed-types";

const BUNDLED_SEED_ID = "KS-FIELD-BIBLE-DECK-SEED-v0";

function isTenWorldId(value: string): value is TenWorldId {
  return [
    "hell",
    "hunger",
    "animality",
    "anger",
    "humanity",
    "rapture",
    "learning",
    "realization",
    "bodhisattva",
    "buddhahood",
  ].includes(value);
}

export function parseLocalBibleSeed(raw: unknown): LocalBibleSeed | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (o.schema !== "ADINKRAROTA_LOCAL_BIBLE_SEED/1.0") return null;
  if (typeof o.seedId !== "string" || !o.seedId.trim()) return null;
  return o as LocalBibleSeed;
}

function mergeWeights(
  target: LocalBibleProfile["cardWorldWeights"],
  source: LocalBibleProfile["cardWorldWeights"] | undefined,
) {
  if (!source) return;
  for (const [cardId, weights] of Object.entries(source)) {
    const row = { ...(target[cardId] ?? {}) };
    for (const [worldId, n] of Object.entries(weights ?? {})) {
      if (!isTenWorldId(worldId) || typeof n !== "number") continue;
      row[worldId] = (row[worldId] ?? 0) + n;
    }
    target[cardId] = row;
  }
}

function mergeWorldCounts(
  target: LocalBibleProfile["worldCounts"],
  source: LocalBibleProfile["worldCounts"] | undefined,
) {
  if (!source) return;
  for (const [worldId, n] of Object.entries(source)) {
    if (!isTenWorldId(worldId) || typeof n !== "number") continue;
    target[worldId] = (target[worldId] ?? 0) + n;
  }
}

export function importLocalBibleSeed(
  seedInput: LocalBibleSeed | string,
  mode: LocalBibleImportMode = "merge",
): LocalBibleImportResult {
  let seed: LocalBibleSeed | null =
    typeof seedInput === "string" ? null : seedInput;
  if (typeof seedInput === "string") {
    try {
      seed = parseLocalBibleSeed(JSON.parse(seedInput) as unknown);
    } catch {
      return { ok: false, error: "Seed file is not valid JSON" };
    }
  }

  if (!seed) {
    return { ok: false, error: "Invalid seed file (expected ADINKRAROTA_LOCAL_BIBLE_SEED/1.0)" };
  }

  const profile: LocalBibleProfile =
    mode === "replace"
      ? {
          schema: "ADINKRAROTA_LOCAL_BIBLE/1.0",
          navigatorRef: "KS-LIVING-TEN-WORLDS-DECK",
          updatedAt: new Date().toISOString(),
          witnesses: [] as LifeEventWitness[],
          cardWorldWeights: {},
          worldCounts: {},
          importedSeedIds: [],
        }
      : loadLocalBibleProfile();

  const imported = new Set(profile.importedSeedIds ?? []);
  if (mode === "merge" && imported.has(seed.seedId)) {
    return { ok: true, seedId: seed.seedId, addedWitnesses: 0, skipped: true };
  }

  mergeWeights(profile.cardWorldWeights, seed.cardWorldWeights);
  mergeWorldCounts(profile.worldCounts, seed.worldCounts);

  const existingIds = new Set(profile.witnesses.map((w) => w.id));
  let addedWitnesses = 0;
  for (const template of seed.templateWitnesses ?? []) {
    if (!isTenWorldId(template.worldId)) continue;
    if (existingIds.has(template.id)) continue;
    const world = getWorldDef(template.worldId);
    profile.witnesses.push(witnessFromSeedTemplate(template, world.label));
    existingIds.add(template.id);
    addedWitnesses += 1;
  }

  if (profile.witnesses.length > 80) {
    profile.witnesses = profile.witnesses.slice(0, 80);
  }

  profile.importedSeedIds = [...imported, seed.seedId];
  if (seed.provenance?.navigatorRef === "KS-LIVING-TEN-WORLDS-DECK") {
    profile.navigatorRef = seed.provenance.navigatorRef;
  }

  saveLocalBibleProfile(profile);
  return { ok: true, seedId: seed.seedId, addedWitnesses, skipped: false };
}

export function importBundledFieldBibleSeed(
  mode: LocalBibleImportMode = "merge",
): LocalBibleImportResult {
  const seed = parseLocalBibleSeed(bundledFieldBibleSeed);
  if (!seed) {
    return { ok: false, error: "Bundled field bible seed failed validation" };
  }
  return importLocalBibleSeed(seed, mode);
}

export function hasImportedBundledFieldBibleSeed(): boolean {
  const ids = loadLocalBibleProfile().importedSeedIds ?? [];
  return ids.includes(BUNDLED_SEED_ID);
}

export function getBundledFieldBibleSeed(): LocalBibleSeed {
  const seed = parseLocalBibleSeed(bundledFieldBibleSeed);
  if (!seed) throw new Error("Bundled seed invalid");
  return seed;
}