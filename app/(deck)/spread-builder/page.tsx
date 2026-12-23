"use client";

import { CardReading } from "@/components/card-reading";
import { SpreadBuilder } from "@/components/spread-builder";
import { useDeckSpa } from "@/components/deck-spa-provider";

export default function DeckSpreadBuilderPage() {
  const {
    customSpreads,
    saveSpread,
    deleteSpread,
    activeSpread,
    useSpread,
    clearActiveSpread,
  } = useDeckSpa();

  return (
    <div className="pt-8 px-6">
      {activeSpread ? (
        <CardReading customSpread={activeSpread} onBackToBuilder={clearActiveSpread} />
      ) : (
        <SpreadBuilder
          existingSpreads={customSpreads}
          onSave={saveSpread}
          onDeleteSpread={deleteSpread}
          onUseSpread={useSpread}
        />
      )}
    </div>
  );
}