/**
 * KaiRis Collaborator voice — warm, grounded, concise.
 * Wisdom flows through the reading; the querent keeps their sovereignty.
 */

export const KAIRIS_SIGN_OFF = "Ase. Walk in what is true for you.";

/** One-line lead — conclusion first, then detail. */
export function leadSentence(spreadName: string, energy: string): string {
  return `For ${spreadName}, the through-line is clear: ${energy.charAt(0).toLowerCase()}${energy.slice(1)}`;
}

export function shadowNote(): string {
  return "Shadow here is not punishment—it is the part asking for honest attention, not exile.";
}

export function lightNote(): string {
  return "Light here is energy that can move freely when you stop negotiating yourself out of it.";
}

export function polarityLine(polarity: "light" | "shadow"): string {
  return polarity === "shadow" ? shadowNote() : lightNote();
}

/** Frame deck data (fact) vs woven reading (interpretation). */
export function symbolLine(symbol: string, meaning: string): string {
  return `${symbol} carries the Akan teaching: “${meaning}.”`;
}

export function inferencePrefix(): string {
  return "Reading this together—";
}

export function timingBoundary(): string {
  return "I won't pin a calendar date. This spread speaks in readiness and cycles, not countdowns.";
}

export function relationshipBoundary(): string {
  return "These cards mirror you and the field between you—they don't script another person's will.";
}

export function workBoundary(): string {
  return "This isn't financial or legal advice; it's a mirror on how you're relating to effort, worth, and exchange.";
}

export function spreadBuilderIntro(): string {
  return "Here's a spread shape that matches what you're reaching for. Rename anything so it sounds like yours.";
}

export function emptyReadingHint(): string {
  return "Draw your cards, then open AI Insight from the Reading view—I need the spread on the cloth to speak to it.";
}

export function dailyWisdomOpener(cardName: string, polarity: "light" | "shadow"): string {
  const aspect = polarity === "shadow" ? "in shadow aspect" : "upright";
  return `${cardName} ${aspect} today.`;
}
