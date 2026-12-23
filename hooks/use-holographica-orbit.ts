"use client";

import { useCallback, useRef } from "react";
import { useMotionValue, type MotionValue } from "framer-motion";

const YAW_PER_PX = 0.35;
const YAW_CLAMP = 180;

export function useHolographicaOrbit(enabled: boolean): {
  orbitYaw: MotionValue<number>;
  onPointerDown: (e: React.PointerEvent) => void;
  onPointerMove: (e: React.PointerEvent) => void;
  onPointerUp: (e: React.PointerEvent) => void;
} {
  const orbitYaw = useMotionValue(0);
  const dragging = useRef(false);
  const startX = useRef(0);
  const startYaw = useRef(0);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!enabled) return;
      dragging.current = true;
      startX.current = e.clientX;
      startYaw.current = orbitYaw.get();
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [enabled, orbitYaw]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!enabled || !dragging.current) return;
      const delta = e.clientX - startX.current;
      const next = startYaw.current + delta * YAW_PER_PX;
      orbitYaw.set(Math.max(-YAW_CLAMP, Math.min(YAW_CLAMP, next)));
    },
    [enabled, orbitYaw]
  );

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    dragging.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  }, []);

  return { orbitYaw, onPointerDown, onPointerMove, onPointerUp };
}