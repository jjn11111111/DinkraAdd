import {
  inferTenWorldFromText,
  looksLikeLifeEventChat,
} from "@/lib/local-bible/infer-world";
import { getWorldDef } from "@/lib/local-bible/ten-worlds";
import type {
  LifeEventWitness,
  LocalBibleProfile,
  TenWorldId,
} from "@/lib/local-bible/types";
import { LOCAL_BIBLE_STORAGE_KEY } from "@/lib/local-bible/types";

const MAX_WITNESSES = 80;

function emptyProfile(): LocalBibleProfile {
  return {
    schema: "ADINKRAROTA_LOCAL_BIBLE/1.0",
    navigatorRef: "KS-LIVING-TEN-WORLDS-DECK",
    updatedAt: new Date().toISOString(),
    witnesses: [],
    cardWorldWeights: {},
    worldCounts: {},
  };
}

export function loadLocalBibleProfile(): LocalBibleProfile {
  if (typeof window === "undefined") return emptyProfile();
  try {
    const raw = localStorage.getItem(LOCAL_BIBLE_STORAGE_KEY);
    if (!raw) return emptyProfile();
    const parsed = JSON.parse(raw) as LocalBibleProfile;
    if (parsed?.schema !== "ADINKRAROTA_LOCAL_BIBLE/1.0") return emptyProfile();
    return parsed;
  } catch {
    return emptyProfile();
  }
}

export function saveLocalBibleProfile(profile: LocalBibleProfile): void {
  if (typeof window === "undefined") return;
  profile.updatedAt = new Date().toISOString();
  localStorage.setItem(LOCAL_BIBLE_STORAGE_KEY, JSON.stringify(profile));
}

function bumpCardWeights(
  profile: LocalBibleProfile,
  cardIds: string[],
  worldId: TenWorldId,
  delta = 1,
) {
  for (const cardId of cardIds) {
    const row = { ...(profile.cardWorldWeights[cardId] ?? {}) };
    row[worldId] = (row[worldId] ?? 0) + delta;
    profile.cardWorldWeights[cardId] = row;
  }
  profile.worldCounts[worldId] = (profile.worldCounts[worldId] ?? 0) + 1;
}

export function recordLifeWitness(opts: {
  excerpt: string;
  spreadName: string;
  cardIds: string[];
  readingId?: string;
  source?: LifeEventWitness["source"];
}): LifeEventWitness | null {
  if (!looksLikeLifeEventChat(opts.excerpt)) return null;

  const inference = inferTenWorldFromText(opts.excerpt);
  const world = getWorldDef(inference.worldId);

  const witness: LifeEventWitness = {
    id: `LWIT-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    spreadName: opts.spreadName,
    cardIds: opts.cardIds,
    readingId: opts.readingId,
    worldId: inference.worldId,
    worldLabel: world.label,
    excerpt: opts.excerpt.trim().slice(0, 400),
    source: opts.source ?? "chat",
  };

  const profile = loadLocalBibleProfile();
  profile.witnesses.unshift(witness);
  if (profile.witnesses.length > MAX_WITNESSES) {
    profile.witnesses = profile.witnesses.slice(0, MAX_WITNESSES);
  }
  bumpCardWeights(profile, opts.cardIds, inference.worldId);
  saveLocalBibleProfile(profile);
  return witness;
}

export function buildLocalBibleContextBlock(profile?: LocalBibleProfile): string {
  const p = profile ?? (typeof window !== "undefined" ? loadLocalBibleProfile() : emptyProfile());
  if (p.witnesses.length === 0) return "";

  const recent = p.witnesses.slice(0, 5);
  const lines = recent.map(
    (w) =>
      `• ${w.worldLabel} world — “${w.excerpt.slice(0, 120)}${w.excerpt.length > 120 ? "…" : ""}” [cards: ${w.cardIds.join(", ")}]`,
  );

  const topWorlds = Object.entries(p.worldCounts ?? {})
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
    .slice(0, 3)
    .map(([id, n]) => `${getWorldDef(id as TenWorldId).label} (${n})`)
    .join(", ");

  const cardLeans = Object.entries(p.cardWorldWeights)
    .map(([cardId, weights]) => {
      const top = Object.entries(weights ?? {}).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0];
      if (!top) return null;
      return `${cardId}→${getWorldDef(top[0] as TenWorldId).label}`;
    })
    .filter(Boolean)
    .slice(0, 6);

  return [
    "=== LOCAL BIBLE CALIBRATION (participant-sovereign; maps readings to lived events) ===",
    "Authority: DATA_ONLY_WITNESS · not prophecy · you may reject any link",
    `Living Ten Worlds navigator: ${p.navigatorRef}`,
    topWorlds ? `Recent world rhythm: ${topWorlds}` : "",
    cardLeans.length ? `Deck leans (from your chat witnesses): ${cardLeans.join("; ")}` : "",
    "",
    "Recent life witnesses tied to spreads:",
    ...lines,
    "",
    "When you reply, name which world the querent is speaking from and bridge ONE card to their real situation—without inventing facts they did not share.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function exportLocalBibleJson(): string {
  return JSON.stringify(loadLocalBibleProfile(), null, 2);
}