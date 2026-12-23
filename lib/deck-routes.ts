export type DeckView =
  | "home"
  | "gallery"
  | "reading"
  | "guidebook"
  | "spread-builder"
  | "spin-cycle";

export const DECK_PATH_TO_VIEW: Record<string, DeckView> = {
  "/": "home",
  "/gallery": "gallery",
  "/reading": "reading",
  "/guidebook": "guidebook",
  "/spread-builder": "spread-builder",
  "/spin-cycle": "spin-cycle",
};

export function deckViewFromPathname(pathname: string): DeckView {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return DECK_PATH_TO_VIEW[normalized] || "home";
}

export function deckPathForView(view: DeckView): string {
  return view === "home" ? "/" : `/${view}`;
}