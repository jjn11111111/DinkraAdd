"use client";

import { motion } from "framer-motion";
import { preferStableUi } from "@/lib/stable-ui";
import type { DeckView } from "@/lib/deck-routes";
import { DeckNavBar } from "@/components/deck-nav-bar";

export type { DeckView as View };

interface NavigationProps {
  currentView: DeckView;
  onNavigate: (view: DeckView) => void;
}

function StableNavigation(props: NavigationProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/95">
      <DeckNavBar {...props} />
    </nav>
  );
}

function MotionNavigation(props: NavigationProps) {
  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2 }}
      className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border"
    >
      <DeckNavBar {...props} />
    </motion.nav>
  );
}

export function Navigation(props: NavigationProps) {
  if (preferStableUi()) {
    return <StableNavigation {...props} />;
  }
  return <MotionNavigation {...props} />;
}