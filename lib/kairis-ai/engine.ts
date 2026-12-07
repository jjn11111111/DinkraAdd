import type { DrawnCard } from "@/lib/card-data";
import { getGuidebookEntry } from "@/lib/guidebook-data";
import { isDepthModel } from "@/lib/ai-models";
import {
  inferTenWorldFromText,
  looksLikeLifeEventChat,
} from "@/lib/local-bible/infer-world";
import { getWorldDef } from "@/lib/local-bible/ten-worlds";
import {
  parseReadingContext,
  type ParsedCardPosition,
  type ParsedReading,
} from "./parse-reading-context";
import {
  dailyWisdomOpener,
  emptyReadingHint,
  inferencePrefix,
  KAIRIS_SIGN_OFF,
  leadSentence,
  lightNote,
  polarityLine,
  relationshipBoundary,
  shadowNote,
  spreadBuilderIntro,
  symbolLine,
  timingBoundary,
  workBoundary,
} from "./voice";

function overallEnergy(reading: ParsedReading): string {
  const shadowCount = reading.cards.filter((c) => c.polarity === "shadow").length;
  const n = reading.cards.length;
  const lightCount = n - shadowCount;

  if (shadowCount === 0) {
    return "the table is mostly light—what wants expression and follow-through, not more analysis.";
  }
  if (shadowCount >= n - 1) {
    return "shadow is doing the talking—not as omen, but as medicine. Something wants integration before the next outward move.";
  }
  if (lightCount > shadowCount) {
    return "light leads, with shadow as the honest counterweight. Progress stays available when you don't pretend the hard part isn't real.";
  }
  return "light and shadow are evenly matched—this is a spread about holding both truths without canceling either.";
}

function cardPassage(card: ParsedCardPosition, depth: boolean): string {
  const pol = card.polarity === "shadow" ? "Shadow (reversed)" : "Light (upright)";
  const lines: string[] = [
    `${card.positionName} — ${card.positionDescription}`,
    "",
    `${card.cardName} · ${pol}`,
    symbolLine(card.adinkraSymbol, card.adinkraMeaning),
    polarityLine(card.polarity),
    "",
    card.fusedInterpretation,
  ];

  if (depth) {
    if (card.fullDescription) {
      lines.push("", "From the guidebook:", "", card.fullDescription);
    }
    if (card.polarityAspect) {
      lines.push("", `For this position: ${card.polarityAspect}`);
    }
    if (card.celestialBody) {
      lines.push("", `Planetary tone: ${card.celestialBody}.`);
    }
    if (card.keywords.length) {
      lines.push(`Words to sit with: ${card.keywords.join(", ")}.`);
    }
    if (card.inReadings) {
      lines.push("", "In readings:", "", card.inReadings);
    }
  }

  return lines.join("\n");
}

function synthesizeReading(reading: ParsedReading, depth: boolean): string {
  const energy = overallEnergy(reading);
  const themes = reading.cards
    .map((c) => c.keywords[0] ?? c.adinkraSymbol)
    .filter(Boolean);

  const cardBlocks = reading.cards.map((c) => cardPassage(c, depth));

  const synthesis = depth
    ? [
        `${inferencePrefix()}Tarot archetype plus Adinkra symbol work like an error-correcting pair—the same message arrives twice, so you can trust what repeats.`,
        themes.length
          ? `Threads that keep showing up: ${themes.slice(0, 5).join(", ")}.`
          : "The pattern is less about one keyword and more about the tension between poles.",
        energy.charAt(0).toUpperCase() + energy.slice(1),
      ].join("\n\n")
    : [
        `Central threads: ${themes.slice(0, 3).join(", ") || "presence, patience, return to center"}.`,
        energy.charAt(0).toUpperCase() + energy.slice(1),
      ].join("\n\n");

  const contemplation = depth
    ? "Sit with this: what changes if you honor both the aspiration and the fear this spread names—not killing one to feed the other, but listening to both?"
    : "One honest step today beats a perfect map tomorrow. What is the smallest move that respects what these cards mirror back?";

  const swiftNote = depth
    ? ""
    : "\n\n(You chose KaiRis Swift—ask a follow-up if you want a position opened wider.)";

  return [
    leadSentence(reading.spreadName, energy),
    "",
    "I'm here as mirror and lamp, not as verdict. Take what lands; leave what doesn't.",
    "",
    "— Card by card —",
    "",
    cardBlocks.join("\n\n–––\n\n"),
    "",
    "— Woven together —",
    "",
    synthesis,
    "",
    "— For contemplation —",
    "",
    contemplation + swiftNote,
    "",
    KAIRIS_SIGN_OFF,
  ].join("\n");
}

export function composeSpreadReading(
  readingContext: string,
  modelId: string | undefined,
): string {
  const parsed = parseReadingContext(readingContext);
  if (!parsed || parsed.cards.length === 0) {
    return [
      "I don't have the spread in front of me yet.",
      "",
      emptyReadingHint(),
    ].join("\n");
  }
  return synthesizeReading(parsed, isDepthModel(modelId));
}

export function composeSpreadBuilderReply(userMessage: string): string {
  const lower = userMessage.toLowerCase();
  const positions: string[] = [];

  if (/past|sankofa|history|before/.test(lower)) {
    positions.push("Sankofa (Past) — what wants to be retrieved and integrated, not re-lived.");
  }
  if (/present|now|current|situation/.test(lower)) {
    positions.push("Present Ground — the honest truth of this moment, without spiritual bypass.");
  }
  if (/future|path|direction|next/.test(lower)) {
    positions.push("Path Forward — direction that appears when aspiration and cost are both named.");
  }
  if (/challenge|block|obstacle|shadow/.test(lower)) {
    positions.push("Shadow / Challenge — what seeks awareness, not suppression.");
  }
  if (/advice|guidance|medicine|wisdom/.test(lower)) {
    positions.push("Medicine — practical wisdom aligned with your highest outcome.");
  }
  if (/self|inner|soul|spirit/.test(lower)) {
    positions.push("Inner Stance — your conscious resource in the middle of the question.");
  }

  if (positions.length === 0) {
    positions.push(
      "Situation — the heart of the question.",
      "Challenge — what complicates or deepens it.",
      "Guidance — the medicine the spread can offer.",
    );
  }

  return [
    spreadBuilderIntro(),
    "",
    ...positions.map((p, i) => `${i + 1}. ${p}`),
    "",
    "Three to five positions usually tell the clearest story; seven when you need a full arc.",
    "",
    "When it fits, add these in Create Spread and run the reading.",
  ].join("\n");
}

export function composeFollowUp(
  userMessage: string,
  readingContext: string,
  modelId: string | undefined,
): string {
  const parsed = parseReadingContext(readingContext);
  const depth = isDepthModel(modelId);
  const lower = userMessage.toLowerCase();

  if (!parsed || parsed.cards.length === 0) {
    return "I stay with the cards already on your cloth. Name a position or a card and I'll go deeper there.";
  }

  const mentioned = parsed.cards.filter(
    (c) =>
      lower.includes(c.cardName.toLowerCase()) ||
      lower.includes(c.positionName.toLowerCase()) ||
      lower.includes(c.adinkraSymbol.toLowerCase()),
  );
  const focus = mentioned.length > 0 ? mentioned : [parsed.cards[0]];

  if (/timing|when|how long|soon/.test(lower)) {
    return [
      timingBoundary(),
      "",
      ...focus.map((c) => {
        const note =
          c.polarity === "shadow"
            ? "Integration may need to come before acceleration."
            : "Momentum favors clarity over urgency.";
        return `${c.cardName} (${c.positionName}): ${note}`;
      }),
      "",
      "Better question: What becomes possible when I'm ready—not when I'm rushed?",
    ].join("\n");
  }

  if (/love|relationship|partner|friend/.test(lower)) {
    return [
      relationshipBoundary(),
      "",
      ...focus.map(
        (c) =>
          `${c.cardName} · ${c.adinkraSymbol}: ${c.adinkraMeaning}\nIn ${c.positionName}: ${c.fusedInterpretation}`,
      ),
      "",
      depth
        ? "Where can you show up with both boundaries and openness? The spread rarely asks you to abandon either."
        : "One honest conversation—or one clean boundary—may align you more than waiting for certainty.",
    ].join("\n\n");
  }

  if (looksLikeLifeEventChat(userMessage)) {
    const world = inferTenWorldFromText(userMessage);
    const wdef = getWorldDef(world.worldId);
    const cardBridge = focus
      .map(
        (c) =>
          `${c.cardName} (${c.positionName}): in your ${wdef.label.toLowerCase()} season, this symbol—${c.adinkraSymbol}—often names ${c.keywords[0] ?? "the tension you're carrying"}.`,
      )
      .slice(0, 2);

    return [
      `I hear this in the ${wdef.label} world (${wdef.short}). That is a life-state lane, not a verdict—one moment can hold many worlds.`,
      "",
      "Mapping your spread to what you shared (not inventing details beyond your words):",
      "",
      ...cardBridge,
      "",
      depth
        ? "Local bible calibration: if this resonance lands, tell me what was literally true in the last 72 hours—we'll strengthen the deck's memory of your path."
        : "What happened in plain facts—who, where, when—for one card you want anchored to real life?",
    ].join("\n");
  }

  if (/work|career|job|money|finance/.test(lower)) {
    return [
      workBoundary(),
      "",
      ...focus.map((c) => {
        const kw = c.keywords.slice(0, 3).join(", ") || c.adinkraMeaning;
        const pol = c.polarity === "shadow" ? "Shadow" : "Light";
        return `${c.positionName} — ${c.cardName} (${pol}): ${kw}.\n${c.fusedInterpretation}`;
      }),
      "",
      "What action honors both your aspiration and the real constraints you named?",
    ].join("\n\n");
  }

  if (/mean|explain|what does|tell me about/.test(lower)) {
    return focus
      .map((c) => {
        const pol = c.polarity === "shadow" ? "Shadow (reversed)" : "Light (upright)";
        const lines = [
          `${c.cardName} in ${c.positionName}`,
          "",
          pol + ". " + (c.polarity === "shadow" ? shadowNote() : lightNote()),
          "",
          symbolLine(c.adinkraSymbol, c.adinkraMeaning),
          "",
          c.fusedInterpretation,
        ];
        if (depth && c.fullDescription) {
          lines.push("", "From the guidebook:", "", c.fullDescription);
        }
        if (c.inReadings) lines.push("", "In readings:", "", c.inReadings);
        return lines.join("\n");
      })
      .join("\n\n–––\n\n");
  }

  return [
    "Back to your spread:",
    "",
    ...focus.map((c) => {
      const pol = c.polarity === "shadow" ? "Shadow" : "Light";
      return `${c.positionName} — ${c.cardName} (${pol}): ${c.fusedInterpretation}`;
    }),
    "",
    `You asked: “${userMessage.trim()}”`,
    "",
    depth
      ? "Notice which pole—fulfillment or fear—your question is really touching. The cards already named both; your work is honest listening."
      : "Which card in this spread feels most alive in your body right now? Start there.",
  ].join("\n");
}

export function composeDailyWisdom(card: DrawnCard): string {
  const guidebook = getGuidebookEntry(card.id);
  const aspect =
    card.polarity === "reversed"
      ? guidebook?.shadowAspect
      : guidebook?.lightAspect;
  const polarity = card.polarity === "reversed" ? "shadow" : "light";

  const sentences: string[] = [
    dailyWisdomOpener(card.name, polarity),
    `${card.adinkraSymbol} says: ${card.adinkraMeaning}`,
  ];

  const core = aspect ?? card.fusedInterpretation;
  if (core) {
    const trimmed =
      core.length > 220 ? core.slice(0, 217).trimEnd() + "…" : core;
    sentences.push(trimmed);
  }

  if (card.polarityKeywords.length) {
    sentences.push(`Carry one word: ${card.polarityKeywords[0]}.`);
  }

  return sentences.slice(0, 3).join(" ");
}

export interface SpinCycleParams {
  cycleTitle?: string;
  situation: string;
  fulfillmentPole?: string;
  anxietyPole?: string;
  birthName?: string;
  birthDate?: string;
  birthTime?: string;
  birthPlace?: string;
  natalProfile?: string;
  extraContext?: string;
  transitContext?: string;
  ephemerisBlock?: string;
}

export function composeSpinCycleInsight(params: SpinCycleParams): string {
  const fulfillment =
    params.fulfillmentPole?.trim() || "the outcome you most want to claim";
  const anxiety =
    params.anxietyPole?.trim() || "the cost, fear, or identity threat you sense";
  const title = params.cycleTitle?.trim() || "this cycle";

  const natalLines: string[] = [];
  if (params.natalProfile) {
    natalLines.push(`Birth-key pattern (as given): ${params.natalProfile}`);
  }
  if (params.transitContext) {
    natalLines.push(`Transit weather: ${params.transitContext}`);
  }
  if (params.ephemerisBlock) {
    natalLines.push(`Sky snapshot: ${params.ephemerisBlock}`);
  }
  if (params.extraContext) {
    natalLines.push(`Extra context: ${params.extraContext}`);
  }

  return [
    `The spell of this moment: you want ${fulfillment}, and you feel the pull of ${anxiety}. Both belong in the room.`,
    "",
    `Situation: ${params.situation.trim()}`,
    "",
    "— Natal + now —",
    natalLines.length ? natalLines.join("\n") : "No birth chart detail was provided—lean on the situation and the polarity above.",
    "",
    "The anxiety pole often guards something that once kept you safe. The fulfillment pole is not fantasy; it's the direction your energy already leans when you're honest.",
    "",
    "— Highest-outcome moves (this week) —",
    "",
    "Name both poles out loud once, without trying to solve them in the same breath.",
    `Write one sentence: “If I weren't afraid of ${anxiety}, I would…”`,
    "Take one small action toward fulfillment that doesn't need anyone else's permission.",
    "Drop one micro-habit that keeps the anxiety pole on autopilot—over-scroll, over-prepare, over-explain.",
    "Ask someone you trust to mirror what they see—not to fix you.",
    `Rename “${title}” until the title feels true, not performative.`,
    "",
    "— Neutral node —",
    "",
    `You don't have to destroy ${anxiety} to reach ${fulfillment}. The middle path: “I can want this and feel this fear without letting either run the whole show.”`,
    "",
    "— Next 24 hours —",
    "",
    "Ten minutes: list three times you've navigated tension like this before. Then do one item from the list above before the day ends.",
    "",
    KAIRIS_SIGN_OFF,
  ].join("\n");
}

export function composeChatReply(
  userMessage: string,
  readingContext: string | undefined,
  isSpreadBuilder: boolean,
  modelId: string | undefined,
  priorUserMessages: string[],
): string {
  if (isSpreadBuilder) {
    return composeSpreadBuilderReply(userMessage);
  }

  const isFollowUp =
    priorUserMessages.length > 1 ||
    (readingContext &&
      !/interpret|reading|spread|what do these|explain these|comprehensive/i.test(
        userMessage,
      ));

  if (readingContext && isFollowUp) {
    return composeFollowUp(userMessage, readingContext, modelId);
  }

  if (readingContext) {
    return composeSpreadReading(readingContext, modelId);
  }

  return [
    "KaiRis Collaborator works best with cards on the cloth.",
    "",
    emptyReadingHint(),
  ].join("\n");
}
