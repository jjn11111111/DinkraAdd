export type {
  DeckLabyrinthIndex,
  LabyrinthBearing,
  LabyrinthRelatedLink,
  LabyrinthTagKind,
} from "@/lib/labyrinth-navigator/types";

export {
  buildDeckLabyrinthIndex,
  cardMatchesLabyrinthTag,
  foldTagLabel,
  getBearing,
  getDeckLabyrinthIndex,
  getLabyrinthRelatedLinks,
  getRelatedCardsForBearing,
  searchBearings,
} from "@/lib/labyrinth-navigator/deck-index";