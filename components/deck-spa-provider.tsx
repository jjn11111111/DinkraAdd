"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ContextSubtree } from "@/components/context-subtree";
import { usePathname, useRouter } from "next/navigation";
import type { CustomSpread } from "@/components/spread-builder";
import {
  setReadingHandoff,
  type ReadingHandoffIntent,
} from "@/lib/reading-handoff";
import { preferStableUi } from "@/lib/stable-ui";
import {
  deckPathForView,
  deckViewFromPathname,
  type DeckView,
} from "@/lib/deck-routes";

const STORAGE_KEY = "adinkrarota-custom-spreads";

type DeckSpaContextValue = {
  currentView: DeckView;
  navigate: (view: DeckView) => void;
  customSpreads: CustomSpread[];
  saveSpread: (spread: CustomSpread) => void;
  deleteSpread: (id: string) => void;
  activeSpread: CustomSpread | null;
  useSpread: (spread: CustomSpread) => void;
  clearActiveSpread: () => void;
  anchorReading: (cardId: string, intent: ReadingHandoffIntent) => void;
};

const DeckSpaContext = createContext<DeckSpaContextValue | null>(null);

export function useDeckSpa(): DeckSpaContextValue {
  const ctx = useContext(DeckSpaContext);
  if (!ctx) {
    throw new Error("useDeckSpa must be used within DeckSpaProvider");
  }
  return ctx;
}

export function DeckSpaProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const currentView = deckViewFromPathname(pathname);

  const [customSpreads, setCustomSpreads] = useState<CustomSpread[]>([]);
  const [activeSpread, setActiveSpread] = useState<CustomSpread | null>(null);
  const [spreadsHydrated, setSpreadsHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setCustomSpreads(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load custom spreads:", e);
    } finally {
      setSpreadsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!spreadsHydrated || typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customSpreads));
    } catch (e) {
      console.error("Failed to save custom spreads:", e);
    }
  }, [customSpreads, spreadsHydrated]);

  const navigate = useCallback(
    (view: DeckView) => {
      setActiveSpread(null);
      const path = deckPathForView(view);
      const normalized =
        pathname.length > 1 && pathname.endsWith("/")
          ? pathname.slice(0, -1)
          : pathname;
      if (normalized !== path) {
        router.push(path, { scroll: false });
      }
      if (typeof window !== "undefined") {
        window.scrollTo({
          top: 0,
          behavior: preferStableUi() ? "auto" : "smooth",
        });
      }
    },
    [pathname, router],
  );

  const saveSpread = useCallback((spread: CustomSpread) => {
    setCustomSpreads((prev) => {
      const existing = prev.findIndex((s) => s.id === spread.id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = spread;
        return updated;
      }
      return [...prev, spread];
    });
  }, []);

  const deleteSpread = useCallback((id: string) => {
    setCustomSpreads((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const useSpread = useCallback((spread: CustomSpread) => {
    setActiveSpread(spread);
  }, []);

  const clearActiveSpread = useCallback(() => {
    setActiveSpread(null);
  }, []);

  const anchorReading = useCallback(
    (cardId: string, intent: ReadingHandoffIntent) => {
      setReadingHandoff(cardId, intent);
      navigate("reading");
    },
    [navigate],
  );

  const value = useMemo(
    () => ({
      currentView,
      navigate,
      customSpreads,
      saveSpread,
      deleteSpread,
      activeSpread,
      useSpread,
      clearActiveSpread,
      anchorReading,
    }),
    [
      currentView,
      navigate,
      customSpreads,
      saveSpread,
      deleteSpread,
      activeSpread,
      useSpread,
      clearActiveSpread,
      anchorReading,
    ],
  );

  return (
    <DeckSpaContext.Provider value={value}>
      <ContextSubtree>{children}</ContextSubtree>
    </DeckSpaContext.Provider>
  );
}