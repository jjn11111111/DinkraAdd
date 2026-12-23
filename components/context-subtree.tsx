"use client";

import { memo, type ReactNode } from "react";

/**
 * When a context provider re-renders, React still re-renders its child tree.
 * Wrapping `children` in memo skips that cascade unless the slot reference changes.
 * @see https://react.dev/reference/react/memo
 */
export const ContextSubtree = memo(function ContextSubtree({
  children,
}: {
  children: ReactNode;
}) {
  return children;
});