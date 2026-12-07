"use client";

import { useMemo } from "react";
import { Compass } from "lucide-react";
import { allCards } from "@/lib/card-data";
import {
  foldTagLabel,
  getDeckLabyrinthIndex,
  getLabyrinthRelatedLinks,
  getRelatedCardsForBearing,
} from "@/lib/labyrinth-navigator";

type LabyrinthTagNavigatorProps = {
  cardId: string;
  /** Navigate to another card in the deck (gallery / guidebook). */
  onOpenCard?: (cardId: string) => void;
  /** Set gallery search to this labyrinth bearing (folded key). */
  onSelectTag?: (labelFolded: string, label: string) => void;
  className?: string;
};

const cardById = new Map(allCards.map((c) => [c.id, c]));

export function LabyrinthTagNavigator({
  cardId,
  onOpenCard,
  onSelectTag,
  className = "",
}: LabyrinthTagNavigatorProps) {
  const index = getDeckLabyrinthIndex();

  const relatedLinks = useMemo(
    () => getLabyrinthRelatedLinks(index, cardId, 10),
    [index, cardId],
  );

  if (relatedLinks.length === 0) {
    return null;
  }

  return (
    <section className={className} aria-label="Labyrinth tag navigator">
      <div className="flex items-center gap-2 mb-2">
        <Compass className="w-4 h-4 text-primary" aria-hidden />
        <h4 className="text-xs uppercase tracking-widest text-primary">
          Labyrinth navigator
        </h4>
      </div>
      <p className="text-xs text-muted-foreground font-serif mb-3 leading-relaxed">
        KaiRis labyrinth concordance — each tag reopens every card that witnessed
        the same thread across the deck.
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {relatedLinks.map((link) => (
          <button
            key={link.bearingId}
            type="button"
            onClick={() => onSelectTag?.(link.labelFolded, link.label)}
            className="px-2.5 py-1 text-xs rounded-full border border-primary/40 text-primary/90 font-serif hover:bg-primary/10 transition-colors"
            title={`${link.sharedCardCount} cards share “${link.label}”`}
          >
            {link.label}
            <span className="ml-1 opacity-70">· {link.sharedCardCount}</span>
          </button>
        ))}
      </div>

      <ul className="space-y-2">
        {relatedLinks.slice(0, 4).map((link) => (
          <li key={`${link.bearingId}-rows`} className="text-sm">
            <span className="text-muted-foreground font-serif">{link.label} → </span>
            <span className="inline-flex flex-wrap gap-1">
              {link.otherCardIds.slice(0, 5).map((id) => {
                const c = cardById.get(id);
                if (!c) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onOpenCard?.(id)}
                    className="text-primary underline-offset-2 hover:underline font-serif"
                  >
                    {c.name}
                  </button>
                );
              })}
              {link.otherCardIds.length > 5 ? (
                <button
                  type="button"
                  className="text-muted-foreground font-serif hover:text-foreground"
                  onClick={() => onSelectTag?.(link.labelFolded, link.label)}
                >
                  +{link.otherCardIds.length - 5} more
                </button>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Keyword chip wired to labyrinth routes */
export function LabyrinthKeywordChip({
  keyword,
  cardId,
  onSelectTag,
}: {
  keyword: string;
  cardId: string;
  onSelectTag?: (labelFolded: string, label: string) => void;
  onOpenCard?: (cardId: string) => void;
}) {
  const index = getDeckLabyrinthIndex();
  const folded = foldTagLabel(keyword);
  const bearing = index.byFolded.get(folded);
  const shared = bearing && bearing.cardCount > 1;

  if (!onSelectTag || !shared) {
    return (
      <span className="px-3 py-1.5 text-xs rounded-full bg-muted text-foreground/80 font-serif border border-border/50">
        {keyword}
      </span>
    );
  }

  const others = getRelatedCardsForBearing(index, folded, cardId).length;

  return (
    <button
      type="button"
      onClick={() => onSelectTag(folded, keyword)}
      className="px-3 py-1.5 text-xs rounded-full bg-muted text-foreground/80 font-serif border border-border/50 hover:border-primary/50 transition-colors text-left"
      title={
        others > 0
          ? `${others + 1} cards share this tag`
          : "Open labyrinth bearing"
      }
    >
      {keyword}
      {others > 0 ? (
        <span className="ml-1 text-primary/80">↗{others + 1}</span>
      ) : null}
    </button>
  );
}
