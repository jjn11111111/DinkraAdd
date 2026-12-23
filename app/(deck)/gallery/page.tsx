"use client";

import { CardGallery } from "@/components/card-gallery";
import { useDeckSpa } from "@/components/deck-spa-provider";
import { COIN_PAIRING_LINE } from "@/lib/site-brand";

export default function DeckGalleryPage() {
  const { anchorReading } = useDeckSpa();

  return (
    <div className="pt-8">
      <div className="text-center mb-8 px-6">
        <h1 className="text-4xl font-bold text-gold-gradient mb-4">The Deck</h1>
        <p className="text-muted-foreground font-serif max-w-2xl mx-auto">
          {COIN_PAIRING_LINE}
        </p>
      </div>
      <CardGallery onAnchorReading={anchorReading} />
    </div>
  );
}