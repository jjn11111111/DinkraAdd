/** Adapted from KaiRis KS_LABYRINTH_LIVE_NAVIGATOR bearing / concordance model (deck-local). */

export type LabyrinthTagKind =
  | "KEYWORD"
  | "ADINKRA"
  | "ELEMENT"
  | "CELESTIAL"
  | "ZODIAC"
  | "NUMEROLOGY"
  | "SUIT";

export type LabyrinthBearingStatus = "CROSS_CARD_ALIGNMENT";

export type LabyrinthBearing = {
  bearingId: string;
  label: string;
  labelFolded: string;
  termKind: LabyrinthTagKind;
  mentionCount: number;
  cardCount: number;
  cardIds: string[];
  status: LabyrinthBearingStatus;
};

export type LabyrinthRelatedLink = {
  bearingId: string;
  label: string;
  labelFolded: string;
  termKind: LabyrinthTagKind;
  sharedCardCount: number;
  otherCardIds: string[];
};

export type DeckLabyrinthIndex = {
  schema: "KS_DECK_LABYRINTH/1.0";
  navigatorId: "KS-LABYRINTH-LIVE-NAVIGATOR-DECK";
  cardCount: number;
  bearingCount: number;
  /** labelFolded → bearing */
  byFolded: Map<string, LabyrinthBearing>;
  /** cardId → folded labels on that card */
  cardTags: Map<string, string[]>;
};