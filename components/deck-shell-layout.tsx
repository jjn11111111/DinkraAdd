"use client";

import { memo, type ReactNode } from "react";
import { Navigation } from "@/components/navigation";
import { ContextSubtree } from "@/components/context-subtree";
import { ParallaxStarfield, CosmicOrbs } from "@/components/parallax-layers";
import { FOOTER_LINE } from "@/lib/site-brand";
import { preferStableUi } from "@/lib/stable-ui";
import { DeckSpaProvider, useDeckSpa } from "@/components/deck-spa-provider";

const DeckMain = memo(function DeckMain({ children }: { children: ReactNode }) {
  return <main className="relative z-10 pt-16">{children}</main>;
});

function DeckShellInner({ children }: { children: ReactNode }) {
  const { currentView, navigate } = useDeckSpa();
  const stableUi = preferStableUi();

  return (
    <div className={`min-h-screen ${stableUi ? "cosmic-bg-static" : "cosmic-bg"}`}>
      {!stableUi && (
        <>
          <ParallaxStarfield />
          <CosmicOrbs />
        </>
      )}

      <Navigation currentView={currentView} onNavigate={navigate} />

      <DeckMain>
        <ContextSubtree>{children}</ContextSubtree>
      </DeckMain>

      <footer className="relative z-10 py-8 px-6 border-t border-border bg-background/50">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-sm text-muted-foreground font-serif">{FOOTER_LINE}</p>
        </div>
      </footer>
    </div>
  );
}

/** Persists across /gallery, /reading, etc. — avoids remounting nav + auth churn. */
export function DeckShellLayout({ children }: { children: ReactNode }) {
  return (
    <DeckSpaProvider>
      <DeckShellInner>{children}</DeckShellInner>
    </DeckSpaProvider>
  );
}