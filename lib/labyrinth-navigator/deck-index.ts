import { allCards, suitInfo, type CardType } from "@/lib/card-data";
import type {
  DeckLabyrinthIndex,
  LabyrinthBearing,
  LabyrinthRelatedLink,
  LabyrinthTagKind,
} from "@/lib/labyrinth-navigator/types";

const STOPWORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "of",
  "in",
  "to",
  "with",
  "that",
  "which",
  "by",
  "for",
  "on",
  "as",
  "is",
  "are",
  "its",
]);

/** Folded label for concordance keys (OG labyrinth: label_folded). */
export function foldTagLabel(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function bearingId(folded: string): string {
  return `KBEARING:deck:${folded.replace(/\s+/g, "-")}`;
}

function addTag(
  buckets: Map<string, { label: string; kind: LabyrinthTagKind; cards: Set<string> }>,
  rawLabel: string,
  kind: LabyrinthTagKind,
  cardId: string,
) {
  const label = rawLabel.trim();
  if (!label) return;
  const folded = foldTagLabel(label);
  if (!folded || folded.length < 2) return;
  if (STOPWORDS.has(folded)) return;

  const existing = buckets.get(folded);
  if (existing) {
    existing.cards.add(cardId);
    return;
  }
  buckets.set(folded, { label, kind, cards: new Set([cardId]) });
}

function tokensFromPhrase(phrase: string, kind: LabyrinthTagKind, cardId: string, buckets: Map<string, { label: string; kind: LabyrinthTagKind; cards: Set<string> }>) {
  for (const word of phrase.split(/[\s,;·]+/)) {
    const cleaned = word.replace(/[()]/g, "").trim();
    if (cleaned.length >= 3) {
      addTag(buckets, cleaned, kind, cardId);
    }
  }
}

export function buildDeckLabyrinthIndex(cards: CardType[] = allCards): DeckLabyrinthIndex {
  const buckets = new Map<
    string,
    { label: string; kind: LabyrinthTagKind; cards: Set<string> }
  >();
  const cardTags = new Map<string, string[]>();

  for (const card of cards) {
    const foldedOnCard = new Set<string>();

    for (const keyword of card.keywords) {
      addTag(buckets, keyword, "KEYWORD", card.id);
      foldedOnCard.add(foldTagLabel(keyword));
    }

    addTag(buckets, card.adinkraSymbol, "ADINKRA", card.id);
    foldedOnCard.add(foldTagLabel(card.adinkraSymbol));
    tokensFromPhrase(card.adinkraSymbol, "ADINKRA", card.id, buckets);

    if (card.element) {
      addTag(buckets, card.element, "ELEMENT", card.id);
      foldedOnCard.add(foldTagLabel(card.element));
    }
    if (card.celestialBody) {
      addTag(buckets, card.celestialBody, "CELESTIAL", card.id);
      foldedOnCard.add(foldTagLabel(card.celestialBody));
    }
    if (card.zodiacSign) {
      addTag(buckets, card.zodiacSign, "ZODIAC", card.id);
      foldedOnCard.add(foldTagLabel(card.zodiacSign));
    }
    if (card.numerology) {
      addTag(buckets, card.numerology, "NUMEROLOGY", card.id);
      foldedOnCard.add(foldTagLabel(card.numerology));
    }

    const suitName = suitInfo[card.suit]?.name;
    if (suitName) {
      addTag(buckets, suitName, "SUIT", card.id);
      foldedOnCard.add(foldTagLabel(suitName));
    }

    cardTags.set(
      card.id,
      [...foldedOnCard].filter((f) => f && f.length >= 2),
    );
  }

  const byFolded = new Map<string, LabyrinthBearing>();

  for (const [folded, { label, kind, cards: cardSet }] of buckets) {
    if (!folded) continue;
    const cardIds = [...cardSet];
    byFolded.set(folded, {
      bearingId: bearingId(folded),
      label,
      labelFolded: folded,
      termKind: kind,
      mentionCount: cardIds.length,
      cardCount: cardIds.length,
      cardIds,
      status: "CROSS_CARD_ALIGNMENT",
    });
  }

  return {
    schema: "KS_DECK_LABYRINTH/1.0",
    navigatorId: "KS-LABYRINTH-LIVE-NAVIGATOR-DECK",
    cardCount: cards.length,
    bearingCount: byFolded.size,
    byFolded,
    cardTags,
  };
}

let cachedIndex: DeckLabyrinthIndex | null = null;

export function getDeckLabyrinthIndex(): DeckLabyrinthIndex {
  if (!cachedIndex) {
    cachedIndex = buildDeckLabyrinthIndex();
  }
  return cachedIndex;
}

export function getBearing(
  index: DeckLabyrinthIndex,
  labelOrFolded: string,
): LabyrinthBearing | null {
  const folded = foldTagLabel(labelOrFolded);
  return index.byFolded.get(folded) ?? null;
}

export function searchBearings(
  index: DeckLabyrinthIndex,
  query: string,
  limit = 12,
): LabyrinthBearing[] {
  const q = foldTagLabel(query);
  if (!q) return [];

  const hits: LabyrinthBearing[] = [];
  for (const bearing of index.byFolded.values()) {
    if (
      bearing.labelFolded.includes(q) ||
      bearing.label.toLowerCase().includes(query.toLowerCase())
    ) {
      hits.push(bearing);
    }
  }

  return hits
    .sort((a, b) => b.cardCount - a.cardCount || a.label.localeCompare(b.label))
    .slice(0, limit);
}

export function getRelatedCardsForBearing(
  index: DeckLabyrinthIndex,
  bearingFolded: string,
  excludeCardId?: string,
): string[] {
  const bearing = index.byFolded.get(foldTagLabel(bearingFolded));
  if (!bearing) return [];
  return bearing.cardIds.filter((id) => id !== excludeCardId);
}

export function getLabyrinthRelatedLinks(
  index: DeckLabyrinthIndex,
  cardId: string,
  limit = 8,
): LabyrinthRelatedLink[] {
  const tags = index.cardTags.get(cardId) ?? [];
  const links: LabyrinthRelatedLink[] = [];

  for (const folded of tags) {
    const bearing = index.byFolded.get(folded);
    if (!bearing || bearing.cardCount < 2) continue;

    const otherCardIds = bearing.cardIds.filter((id) => id !== cardId);
    if (otherCardIds.length === 0) continue;

    links.push({
      bearingId: bearing.bearingId,
      label: bearing.label,
      labelFolded: bearing.labelFolded,
      termKind: bearing.termKind,
      sharedCardCount: bearing.cardCount,
      otherCardIds,
    });
  }

  return links
    .sort((a, b) => b.sharedCardCount - a.sharedCardCount)
    .slice(0, limit);
}

export function cardMatchesLabyrinthTag(
  index: DeckLabyrinthIndex,
  cardId: string,
  tagQuery: string,
): boolean {
  const folded = foldTagLabel(tagQuery);
  const tags = index.cardTags.get(cardId) ?? [];
  return tags.includes(folded);
}