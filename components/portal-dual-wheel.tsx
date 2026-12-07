"use client";

import { motion } from "framer-motion";
import type { CSSProperties } from "react";

export type PortalDualWheelSize = "hero" | "compact";

const SIZE_CLASS: Record<PortalDualWheelSize, string> = {
  hero: "w-72 h-72 md:w-96 md:h-96 lg:w-[28rem] lg:h-[28rem]",
  compact: "w-40 h-40 md:w-48 md:h-48",
};

const DURATION: Record<PortalDualWheelSize, { back: number; front: number }> = {
  hero: { back: 90, front: 60 },
  compact: { back: 72, front: 48 },
};

interface PortalDualWheelProps {
  size?: PortalDualWheelSize;
  className?: string;
  parallax?: { x: number; y: number };
  alt?: string;
}

/**
 * Counter-rotating portal wheels — AdinkraRota signature intro.
 * CSS classes in globals.css tune saturation / rim clarity.
 */
export function PortalDualWheel({
  size = "hero",
  className = "",
  parallax = { x: 0, y: 0 },
  alt = "ADINKRAROTA — Tarot and Adinkra portal wheel",
}: PortalDualWheelProps) {
  const durations = DURATION[size];
  const float =
    size === "hero"
      ? { y: [-6, 6, -6] as number[], duration: 4 }
      : { y: [-3, 3, -3] as number[], duration: 3 };

  const parallaxStyle: CSSProperties =
    size === "hero"
      ? {
          transform: `translate(${parallax.x * 0.08}px, ${parallax.y * 0.08}px)`,
        }
      : {};

  return (
    <div
      className={`portal-dual-wheel relative mx-auto ${SIZE_CLASS[size]} ${className}`}
      role="img"
      aria-label={alt}
    >
      <div className="portal-dual-wheel__halo portal-dual-wheel__halo--outer" aria-hidden />
      <div className="portal-dual-wheel__halo portal-dual-wheel__halo--inner" aria-hidden />
      <div className="portal-dual-wheel__rim" aria-hidden />

      <motion.div
        className="absolute inset-0"
        animate={{ y: float.y }}
        transition={{ duration: float.duration, repeat: Infinity, ease: "easeInOut" }}
        style={parallaxStyle}
      >
        <motion.div
          className="portal-dual-wheel__layer portal-dual-wheel__layer--back absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: durations.back, repeat: Infinity, ease: "linear" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/portal-wheel-circle.png"
            alt=""
            aria-hidden
            className="portal-dual-wheel__img absolute inset-0 h-full w-full object-contain object-center"
            draggable={false}
          />
        </motion.div>

        <motion.div
          className="portal-dual-wheel__layer portal-dual-wheel__layer--front absolute inset-0"
          animate={{ rotate: -360 }}
          transition={{ duration: durations.front, repeat: Infinity, ease: "linear" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/portal-wheel-circle.png"
            alt=""
            className="portal-dual-wheel__img portal-dual-wheel__img--front absolute inset-0 h-full w-full object-contain object-center"
            draggable={false}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}