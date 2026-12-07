import { NextResponse } from "next/server";
import {
  foldTagLabel,
  getDeckLabyrinthIndex,
  getLabyrinthRelatedLinks,
  searchBearings,
} from "@/lib/labyrinth-navigator";

/** OG KaiRis labyrinth /api/bearings shape — deck-local, zero egress. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const cardId = searchParams.get("cardId")?.trim() ?? "";
  const index = getDeckLabyrinthIndex();

  if (cardId) {
    const related = getLabyrinthRelatedLinks(index, cardId, 24);
    return NextResponse.json({
      schema: "KS_DECK_LABYRINTH_QUERY/1.0",
      navigator_id: index.navigatorId,
      card_id: cardId,
      query: q || null,
      bearing_count: related.length,
      bearings: related.map((r) => ({
        bearing_id: r.bearingId,
        label: r.label,
        label_folded: r.labelFolded,
        term_kind: r.termKind,
        mention_count: r.sharedCardCount,
        other_card_ids: r.otherCardIds,
        status: "CROSS_CARD_ALIGNMENT",
      })),
      identity_law: "ALIGNMENT_CANDIDATE_NOT_IDENTITY",
      authority: "DATA_ONLY_INDEX",
    });
  }

  const bearings = q
    ? searchBearings(index, q, 24)
    : [...index.byFolded.values()]
        .filter((b) => b.cardCount > 1)
        .sort((a, b) => b.cardCount - a.cardCount)
        .slice(0, 24);

  return NextResponse.json({
    schema: "KS_DECK_LABYRINTH_QUERY/1.0",
    navigator_id: index.navigatorId,
    query: q,
    bearing_count: bearings.length,
    bearings: bearings.map((b) => ({
      bearing_id: b.bearingId,
      label: b.label,
      label_folded: b.labelFolded,
      term_kind: b.termKind,
      mention_count: b.mentionCount,
      card_count: b.cardCount,
      card_ids: b.cardIds,
      status: b.status,
    })),
    folded_query: q ? foldTagLabel(q) : null,
    identity_law: "ALIGNMENT_CANDIDATE_NOT_IDENTITY",
    authority: "DATA_ONLY_INDEX",
  });
}