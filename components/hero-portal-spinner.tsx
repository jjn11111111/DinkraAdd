"use client";

/** Dual portal wheels — CSS spin (stable-friendly, keeps the hero identity). */
export function HeroPortalSpinner({ className = "" }: { className?: string }) {
  return (
    <div
      className={`hero-portal-spinner relative w-72 h-72 md:w-96 md:h-96 lg:w-[28rem] lg:h-[28rem] mx-auto ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-[-12%] rounded-full bg-primary/10 blur-3xl opacity-40"
        aria-hidden
      />
      <div className="hero-portal-wheel hero-portal-wheel--back" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/portal-wheel-circle.png"
          alt=""
          className="absolute inset-0 h-full w-full object-contain object-center"
        />
      </div>
      <div className="hero-portal-wheel hero-portal-wheel--front">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/portal-wheel-circle.png"
          alt="ADINKRAROTA — Tarot + Adinkra portal"
          className="absolute inset-0 h-full w-full object-contain object-center"
        />
      </div>
    </div>
  );
}