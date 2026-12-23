"use client";

import { preferStableUi } from "@/lib/stable-ui";

/** Guidebook / spin steps — skip wait-mode blanking in stable UI. */
export function stablePanelMotion() {
  const stable = preferStableUi();
  if (stable) {
    return {
      initial: false as const,
      animate: { opacity: 1, y: 0 } as const,
      transition: { duration: 0 } as const,
    };
  }
  return {
    initial: { opacity: 0, y: 16 } as const,
    animate: { opacity: 1, y: 0 } as const,
    exit: { opacity: 0, y: -16 } as const,
    transition: { duration: 0.25 } as const,
  };
}

export function presenceMode(): "sync" | "wait" {
  return preferStableUi() ? "sync" : "wait";
}