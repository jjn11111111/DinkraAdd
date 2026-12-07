import type { TenWorldId } from "@/lib/local-bible/types";

export type TenWorldDef = {
  id: TenWorldId;
  label: string;
  short: string;
  /** Life-domain cues for inference (not diagnosis). */
  cues: string[];
};

/** Living Ten Worlds architecture (Nichiren life-states → deck calibration lanes). */
export const LIVING_TEN_WORLDS: TenWorldDef[] = [
  {
    id: "hell",
    label: "Hell",
    short: "Constriction, despair, overwhelm",
    cues: [
      "hopeless",
      "can't",
      "trapped",
      "panic",
      "worthless",
      "suicid",
      "unbearable",
      "nightmare",
    ],
  },
  {
    id: "hunger",
    label: "Hunger",
    short: "Insatiable want, comparison, scarcity",
    cues: [
      "never enough",
      "jealous",
      "obsess",
      "craving",
      "need more",
      "behind",
      "compared to",
      "starving",
    ],
  },
  {
    id: "animality",
    label: "Animality",
    short: "Instinct, survival, immediate impulse",
    cues: [
      "impulse",
      "survival",
      "fight or flight",
      "primal",
      "can't think",
      "reacted",
      "instinct",
    ],
  },
  {
    id: "anger",
    label: "Anger",
    short: "Opposition, ego protection, resentment",
    cues: [
      "angry",
      "furious",
      "unfair",
      "they wronged",
      "resent",
      "rage",
      "blame",
      "defensive",
    ],
  },
  {
    id: "humanity",
    label: "Humanity",
    short: "Calm capacity, social stability, steady ground",
    cues: [
      "steady",
      "normal day",
      "routine",
      "balanced",
      "reasonable",
      "conversation",
      "negotiat",
      "practical",
    ],
  },
  {
    id: "rapture",
    label: "Rapture",
    short: "Joy, relief, peak pleasure (often fleeting)",
    cues: [
      "ecstatic",
      "thrilled",
      "relief",
      "celebrat",
      "won",
      "best day",
      "euphor",
      "grateful burst",
    ],
  },
  {
    id: "learning",
    label: "Learning",
    short: "Curiosity, study, seeking teaching",
    cues: [
      "learn",
      "study",
      "course",
      "mentor",
      "reading about",
      "figure out",
      "research",
      "understand why",
    ],
  },
  {
    id: "realization",
    label: "Realization",
    short: "Insight, inner alignment, seeing pattern",
    cues: [
      "realized",
      "insight",
      "clarity",
      "woke up to",
      "see now",
      "pattern",
      "aha",
      "truth is",
    ],
  },
  {
    id: "bodhisattva",
    label: "Bodhisattva",
    short: "Compassionate action for self and others",
    cues: [
      "help them",
      "care for",
      "community",
      "service",
      "for my kids",
      "show up for",
      "compassion",
      "support",
    ],
  },
  {
    id: "buddhahood",
    label: "Buddhahood",
    short: "Dignity, creative agency, deepest self",
    cues: [
      "aligned",
      "whole",
      "creative",
      "dignity",
      "purpose",
      "manifest",
      "sovereign",
      "at peace with",
    ],
  },
];

export function getWorldDef(id: TenWorldId): TenWorldDef {
  return LIVING_TEN_WORLDS.find((w) => w.id === id) ?? LIVING_TEN_WORLDS[4];
}