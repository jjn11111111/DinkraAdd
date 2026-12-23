"use client";

import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { ChevronDown, BookOpen, Sparkles, RefreshCw, Crown } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useMouseParallax } from "@/hooks/use-parallax";
import { FloatingElement } from "@/components/parallax-layers";
import { useRef } from "react";
import {
  CULTURAL_ATTRIBUTION,
  FUSION_TAGLINE,
  HOME_INSTRUMENT_LINE,
} from "@/lib/site-brand";
import { isHolographicaEnabled } from "@/lib/holographica";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { preferStableUi } from "@/lib/stable-ui";
import { HeroPortalSpinner } from "@/components/hero-portal-spinner";

interface HeroSectionProps {
  onExplore: () => void;
  onReading: () => void;
  onSpinCycle?: () => void;
}

function HeroSectionStable({ onExplore, onReading, onSpinCycle }: HeroSectionProps) {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-6 py-20 overflow-x-hidden">
      <div
        className="hero-stable-grid absolute inset-0 pointer-events-none opacity-10 bg-[url(/images/guidebook/adinkra-symbols-grid.jpeg)] bg-cover bg-center"
        aria-hidden
      />
      <div className="relative z-10 w-full text-center max-w-4xl">
        <HeroPortalSpinner className="mb-6" />
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-wider gold-shimmer mb-6">
          ADINKRAROTA
        </h1>
        <p className="text-lg text-muted-foreground font-serif mb-4 italic">
          Error-correcting wisdom
        </p>
        <p className="text-sm md:text-base text-muted-foreground/90 font-serif mb-8">
          {FUSION_TAGLINE}
        </p>
        <p className="text-sm text-foreground/90 font-serif mb-10">
          {HOME_INSTRUMENT_LINE}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button size="lg" onClick={onReading} className="gap-2 px-8">
            <Sparkles className="w-5 h-5" />
            Begin Reading
          </Button>
          <Button size="lg" variant="outline" onClick={onExplore} className="gap-2 px-8">
            <BookOpen className="w-5 h-5" />
            Explore the Deck
          </Button>
          <Button size="lg" variant="secondary" asChild className="gap-2 px-8">
            <Link href="/pricing">
              <Crown className="w-5 h-5" />
              Member · $2.22/mo
            </Link>
          </Button>
        </div>
        {onSpinCycle && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onSpinCycle}
            className="mt-4 gap-2 text-muted-foreground font-serif"
          >
            <RefreshCw className="w-4 h-4" />
            Spin Cycle
          </Button>
        )}
        <p className="mt-12 text-xs text-muted-foreground font-serif">{CULTURAL_ATTRIBUTION}</p>
      </div>
    </section>
  );
}

function HeroSectionMotion({ onExplore, onReading, onSpinCycle }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mousePosition = useMouseParallax({ strength: 25, easing: 0.04 });
  const heroHolo = isHolographicaEnabled() && !usePrefersReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Parallax transforms for different layers
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const orb1Y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const orb2Y = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  
  // Smooth spring physics
  const smoothBgY = useSpring(bgY, { stiffness: 50, damping: 20 });
  const smoothOrb1Y = useSpring(orb1Y, { stiffness: 40, damping: 15 });
  const smoothOrb2Y = useSpring(orb2Y, { stiffness: 60, damping: 25 });
  const smoothContentY = useSpring(contentY, { stiffness: 80, damping: 30 });

  return (
    <section ref={sectionRef} className="relative min-h-screen flex flex-col items-center justify-center px-6 py-20 overflow-hidden">
      {/* Background with Adinkra symbols pattern - Layer 1 (furthest) */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        style={{ y: smoothBgY }}
      >
        <div 
          className="absolute inset-0 opacity-20 scale-110"
          style={{
            backgroundImage: 'url(/images/guidebook/adinkra-symbols-grid.jpeg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transform: `translate(${mousePosition.x * 0.1}px, ${mousePosition.y * 0.1}px)`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background/80" />
      </motion.div>
      
      {/* Floating orbs - Layer 2 */}
      <motion.div 
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl pointer-events-none"
        style={{ 
          y: smoothOrb1Y,
          x: mousePosition.x * 0.4,
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.2, 0.3, 0.2],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div 
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl pointer-events-none"
        style={{ 
          y: smoothOrb2Y,
          x: mousePosition.x * -0.3,
        }}
        animate={{
          scale: [1.1, 1, 1.1],
          opacity: [0.15, 0.25, 0.15],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
        }}
      />
      
      {/* Additional floating particles */}
      <motion.div 
        className="absolute top-[15%] right-[20%] w-32 h-32 bg-primary/30 rounded-full blur-2xl pointer-events-none"
        style={{ 
          x: mousePosition.x * 0.6,
          y: mousePosition.y * 0.4,
        }}
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div 
        className="absolute bottom-[20%] left-[15%] w-48 h-48 bg-accent/25 rounded-full blur-2xl pointer-events-none"
        style={{ 
          x: mousePosition.x * -0.5,
          y: mousePosition.y * 0.5,
        }}
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.15, 0.3, 0.15],
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
      />

      {/* Content - Layer 3 (foreground) */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 text-center max-w-4xl mx-auto"
        style={{ y: smoothContentY, opacity: contentOpacity }}
      >
        {/* Portal Wheel with Energy Cloud - Enhanced parallax */}
        <FloatingElement amplitude={12} duration={5}>
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8, type: "spring" }}
            className="relative w-72 h-72 md:w-96 md:h-96 lg:w-[28rem] lg:h-[28rem] mx-auto mb-8"
            style={{
              transform: `translate(${mousePosition.x * 0.15}px, ${mousePosition.y * 0.15}px)`,
            }}
          >
            {/* Energy cloud layers with mouse parallax */}
            <motion.div
              className="absolute inset-[-20%] rounded-full bg-primary/10 blur-3xl"
              animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              style={{
                transform: `translate(${mousePosition.x * 0.3}px, ${mousePosition.y * 0.3}px)`,
              }}
            />
            <motion.div
              className="absolute inset-[-10%] rounded-full bg-accent/10 blur-2xl"
              animate={{ scale: [1.1, 1, 1.1], opacity: [0.4, 0.2, 0.4] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              style={{
                transform: `translate(${mousePosition.x * -0.2}px, ${mousePosition.y * -0.2}px)`,
              }}
            />
            <motion.div
              className="absolute inset-0 rounded-full bg-primary/5 blur-xl"
              animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.3, 0.5] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            />
            
            {/* Portal wheels — centered on image midpoint (original img approach) */}
            <motion.div
              className={`absolute inset-0 ${heroHolo ? "holographica-hero-foil" : ""}`}
              animate={{ y: [-6, 6, -6] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              style={{
                transform: `translate(${mousePosition.x * 0.08}px, ${mousePosition.y * 0.08}px)`,
              }}
            >
              {/* Back wheel — same size, clockwise, full opacity */}
              <motion.div
                className="absolute inset-0 overflow-hidden rounded-full"
                style={{
                  filter: 'drop-shadow(0 0 30px rgba(233, 30, 140, 0.3)) drop-shadow(0 0 60px rgba(0, 184, 148, 0.2))',
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/portal-wheel-circle.png"
                  alt=""
                  aria-hidden
                  className="absolute inset-0 h-full w-full object-contain object-center"
                />
              </motion.div>

              {/* Front wheel — same size, counter-clockwise, transparent overlay */}
              <motion.div
                className="absolute inset-0 overflow-hidden rounded-full opacity-45"
                style={{
                  filter: 'drop-shadow(0 0 20px rgba(0, 184, 148, 0.4)) brightness(1.08)',
                }}
                animate={{ rotate: -360 }}
                transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/portal-wheel-circle.png"
                  alt="ADINKRAROTA - Tarot + Adinkra Portal"
                  className="absolute inset-0 h-full w-full object-contain object-center"
                />
              </motion.div>
            </motion.div>
          </motion.div>
        </FloatingElement>

        {/* Title with Water Reflection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="relative mb-6"
        >
          {/* Main Title */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-wider">
            <span className="gold-shimmer">ADINKRAROTA</span>
          </h1>
          
          {/* Water Reflection */}
          <div className="relative h-16 md:h-20 lg:h-24 overflow-hidden" aria-hidden="true">
            <div 
              className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-wider text-primary/30"
              style={{
                transform: 'scaleY(-1)',
                maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 90%)',
                WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 90%)',
              }}
            >
              ADINKRAROTA
            </div>
            {/* Water ripple effect overlay */}
            <div 
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(233,30,140,0.03) 2px, rgba(233,30,140,0.03) 4px)',
                animation: 'ripple 3s ease-in-out infinite',
              }}
            />
          </div>
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-xl md:text-2xl text-muted-foreground font-serif mb-4 italic"
        >
          Error-correcting wisdom
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="text-base md:text-lg text-muted-foreground/80 font-serif max-w-2xl mx-auto mb-4 leading-relaxed"
        >
          {FUSION_TAGLINE}
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85 }}
          className="text-sm md:text-base text-foreground/90 font-serif max-w-xl mx-auto mb-12"
        >
          {HOME_INSTRUMENT_LINE}
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="flex flex-col items-center justify-center gap-4"
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              onClick={onReading}
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8"
            >
              <Sparkles className="w-5 h-5" />
              Begin Reading
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={onExplore}
              className="gap-2 text-base px-8 bg-transparent"
            >
              <BookOpen className="w-5 h-5" />
              Explore the Deck
            </Button>
            <Button
              size="lg"
              variant="secondary"
              asChild
              className="gap-2 text-base px-8"
            >
              <Link href="/pricing">
                <Crown className="w-5 h-5" />
                Member · $2.22/mo
              </Link>
            </Button>
          </div>
          {onSpinCycle && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onSpinCycle}
              className="gap-2 text-muted-foreground hover:text-primary font-serif"
            >
              <RefreshCw className="w-4 h-4" />
              Spin Cycle — map your focus
            </Button>
          )}
        </motion.div>

        {/* Cultural note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-16 text-sm text-muted-foreground/60 font-serif max-w-lg mx-auto"
        >
          <p>{CULTURAL_ATTRIBUTION}</p>
        </motion.div>
      </motion.div>

      {/* Enhanced scroll indicator with parallax response */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.4, duration: 0.6 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{
          opacity: contentOpacity,
        }}
      >
        <motion.span
          className="text-xs text-muted-foreground/60 font-serif tracking-widest uppercase"
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          Scroll to explore
        </motion.span>
        <motion.div
          className="relative w-6 h-10 rounded-full border border-muted-foreground/30 flex justify-center"
          style={{
            transform: `translateX(${mousePosition.x * 0.1}px)`,
          }}
        >
          <motion.div
            className="absolute top-2 w-1.5 h-1.5 rounded-full bg-primary"
            animate={{ 
              y: [0, 16, 0],
              opacity: [1, 0.5, 1],
            }}
            transition={{ 
              duration: 1.5, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
          />
        </motion.div>
        <motion.div
          animate={{ y: [0, 4, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
          className="text-muted-foreground/40"
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </motion.div>
    </section>
  );
}

export function HeroSection(props: HeroSectionProps) {
  if (preferStableUi()) {
    return <HeroSectionStable {...props} />;
  }
  return <HeroSectionMotion {...props} />;
}
