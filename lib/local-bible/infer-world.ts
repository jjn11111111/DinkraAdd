import { LIVING_TEN_WORLDS, type TenWorldDef } from "@/lib/local-bible/ten-worlds";
import type { TenWorldId } from "@/lib/local-bible/types";

export type WorldInference = {
  worldId: TenWorldId;
  world: TenWorldDef;
  score: number;
  matchedCues: string[];
};

export function inferTenWorldFromText(text: string): WorldInference {
  const lower = text.toLowerCase();
  let best: WorldInference = {
    worldId: "humanity",
    world: LIVING_TEN_WORLDS[4],
    score: 0,
    matchedCues: [],
  };

  for (const world of LIVING_TEN_WORLDS) {
    const matched = world.cues.filter((cue) => lower.includes(cue));
    const score = matched.length;
    if (score > best.score) {
      best = {
        worldId: world.id,
        world,
        score,
        matchedCues: matched,
      };
    }
  }

  return best;
}

const LIFE_EVENT_RE =
  /\b(i|i'm|i’ve|we|my|our|today|yesterday|this week|at work|family|partner|mom|dad|boss|doctor|money|health)\b/i;

const INTERPRET_ONLY_RE =
  /^(interpret|explain the cards|what do these cards|reading mean|comprehensive)/i;

export function looksLikeLifeEventChat(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 24) return false;
  if (INTERPRET_ONLY_RE.test(trimmed)) return false;
  return LIFE_EVENT_RE.test(trimmed);
}