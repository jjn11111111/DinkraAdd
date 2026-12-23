"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { HeroSection } from "@/components/hero-section";
import { ParallaxSection, RevealOnScroll } from "@/components/parallax-layers";
import {
  HOME_FEATURES,
  HOME_GUIDEBOOK_CTA,
  HOME_WHY_BODY,
  HOME_WHY_QUOTE,
  HOME_WHY_TITLE,
} from "@/lib/site-brand";
import { preferStableUi } from "@/lib/stable-ui";
import { useDeckSpa } from "@/components/deck-spa-provider";

function FeatureCard({
  title,
  description,
  symbol,
}: {
  title: string;
  description: string;
  symbol: string;
}) {
  if (preferStableUi()) {
    return (
      <div className="p-8 rounded-xl mystical-border bg-card/50 text-center h-full">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full border border-primary/30 flex items-center justify-center">
          <span className="text-2xl font-serif text-gold-gradient">{symbol}</span>
        </div>
        <h3 className="text-xl font-semibold text-primary mb-3">{title}</h3>
        <p className="text-muted-foreground font-serif text-sm leading-relaxed">
          {description}
        </p>
      </div>
    );
  }
  return (
    <motion.div
      whileHover={{
        y: -8,
        rotateX: 5,
        rotateY: 5,
        transition: { duration: 0.3 },
      }}
      className="p-8 rounded-xl mystical-border bg-card/50 backdrop-blur-sm text-center perspective-1000 preserve-3d h-full"
      style={{ transformStyle: "preserve-3d" }}
    >
      <motion.div
        className="w-16 h-16 mx-auto mb-6 rounded-full border border-primary/30 flex items-center justify-center"
        whileHover={{
          scale: 1.1,
          boxShadow: "0 0 30px rgba(233, 30, 140, 0.4)",
        }}
        transition={{ duration: 0.3 }}
      >
        <span className="text-2xl font-serif text-gold-gradient">{symbol}</span>
      </motion.div>
      <h3 className="text-xl font-semibold text-primary mb-3">{title}</h3>
      <p className="text-muted-foreground font-serif text-sm leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
}

function DeckHomeViewInner() {
  const { navigate } = useDeckSpa();
  const stableUi = preferStableUi();

  return (
    <>
      <HeroSection
        onExplore={() => navigate("gallery")}
        onReading={() => navigate("reading")}
        onSpinCycle={() => navigate("spin-cycle")}
      />

      <section className="py-20 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <RevealOnScroll>
            <h2 className="text-3xl font-bold text-center text-gold-gradient mb-12">
              What you get
            </h2>
          </RevealOnScroll>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOME_FEATURES.map((feature, i) => (
              <RevealOnScroll key={feature.title} delay={i * 0.1}>
                <ParallaxSection speed={0.1 + i * 0.05}>
                  <FeatureCard
                    title={feature.title}
                    description={feature.description}
                    symbol={feature.symbol}
                  />
                </ParallaxSection>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-secondary/30 relative overflow-hidden">
        {!stableUi && (
          <>
            <motion.div
              className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl"
              style={{ y: -50 }}
              animate={{ y: [-50, -30, -50], x: [0, 20, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute bottom-0 left-0 w-80 h-80 bg-accent/5 rounded-full blur-3xl"
              animate={{ y: [0, -30, 0], x: [0, -20, 0] }}
              transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            />
          </>
        )}

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <RevealOnScroll>
            <h2 className="text-3xl font-bold text-gold-gradient mb-6">
              {HOME_WHY_TITLE}
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delay={0.1}>
            <ParallaxSection speed={0.08}>
              <p className="text-muted-foreground font-serif leading-relaxed mb-6">
                {HOME_WHY_BODY}
              </p>
            </ParallaxSection>
          </RevealOnScroll>
          <RevealOnScroll delay={0.2}>
            <ParallaxSection speed={0.12}>
              <div className="p-6 rounded-xl bg-card/50 border border-primary/30 mb-6 backdrop-blur-sm">
                <p className="text-foreground font-serif leading-relaxed italic">
                  {HOME_WHY_QUOTE}
                </p>
              </div>
            </ParallaxSection>
          </RevealOnScroll>
          <RevealOnScroll delay={0.3}>
            <p className="text-muted-foreground font-serif text-sm leading-relaxed">
              {HOME_GUIDEBOOK_CTA}{" "}
              <button
                type="button"
                onClick={() => navigate("guidebook")}
                className="text-primary hover:underline font-medium"
              >
                Open Guidebook →
              </button>
            </p>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}

export const DeckHomeView = memo(DeckHomeViewInner);