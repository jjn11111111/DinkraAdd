"use client";

import { memo } from "react";

/** Dual portal wheels — CSS spin (stable-friendly, keeps the hero identity). */
function HeroPortalSpinnerInner({ className = "" }: { className?: string }) {
  return (
    <div
      className={`hero-portal-spinner-outer w-72 h-72 md:w-96 md:h-96 lg:w-[28rem] lg:h-[28rem] mx-auto overflow-visible ${className}`}
    >
      <div className="hero-portal-spinner relative h-full w-full overflow-visible">
        <div className="hero-portal-wheel hero-portal-wheel--back" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/portal-wheel-circle.png"
            alt=""
            draggable={false}
            className="hero-portal-wheel-img"
          />
        </div>
        <div className="hero-portal-wheel hero-portal-wheel--front">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/portal-wheel-circle.png"
            alt="ADINKRAROTA — Tarot + Adinkra portal"
            draggable={false}
            className="hero-portal-wheel-img"
          />
        </div>
      </div>
    </div>
  );
}

export const HeroPortalSpinner = memo(HeroPortalSpinnerInner);