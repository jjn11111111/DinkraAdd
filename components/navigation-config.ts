import type { DeckView } from "@/lib/deck-routes";

export const NAV_ITEMS: { label: string; view: DeckView; primary?: boolean }[] = [
  { label: "Home", view: "home" },
  { label: "Reading", view: "reading", primary: true },
  { label: "Guidebook", view: "guidebook" },
  { label: "The Deck", view: "gallery" },
  { label: "Create Spread", view: "spread-builder" },
  { label: "Spin Cycle", view: "spin-cycle" },
];

export function navItemClass(
  currentView: DeckView,
  item: (typeof NAV_ITEMS)[number],
) {
  return `relative px-4 py-2 text-sm font-serif transition-colors rounded-md ${
    currentView === item.view
      ? "text-primary"
      : item.primary
        ? "text-foreground/90 hover:text-primary"
        : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
  }`;
}