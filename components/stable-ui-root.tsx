"use client";

import { useEffect } from "react";
import { preferStableUi } from "@/lib/stable-ui";

/** Marks document for CSS that disables expensive motion/blur in stable mode. */
export function StableUiRoot() {
  useEffect(() => {
    const el = document.documentElement;
    if (preferStableUi()) {
      el.setAttribute("data-stable-ui", "1");
    } else {
      el.removeAttribute("data-stable-ui");
    }
  }, []);
  return null;
}