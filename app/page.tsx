"use client";

// ADINKRAROTA - Tarot + Adinkra Portal
import { useState, useRef, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Navigation } from "@/components/navigation";
import { HeroSection } from "@/components/hero-section";
import { CardGallery } from "@/components/card-gallery";
import { CardReading } from "@/components/card-reading";
import { Guidebook } from "@/components/guidebook";
import { SpreadBuilder, type CustomSpread } from "@/components/spread-builder";
import { SpinCycle } from "@/components/spin-cycle";
import { useAuth } from "@/components/auth-provider";
import { ParallaxStarfield, CosmicOrbs, RevealOnScroll, ParallaxSection } from "@/components/parallax-layers";
import {
  FOOTER_LINE,
  HOME_FEATURES,
  HOME_GUIDEBOOK_CTA,
  HOME_WHY_BODY,
  HOME_WHY_QUOTE,
  HOME_WHY_TITLE,
  COIN_PAIRING_LINE,
} from "@/lib/site-brand";
import {
  setReadingHandoff,
  type ReadingHandoffIntent,
} from "@/lib/reading-handoff";
import { preferStableUi } from "@/lib/stable-ui";

type View = "home" | "gallery" | "reading" | "guidebook" | "spread-builder" | "spin-cycle";

const STORAGE_KEY = "adinkrarota-custom-spreads";

// Map URL paths to views
const PATH_TO_VIEW: Record<string, View> = {
  "/": "home",
  "/gallery": "gallery",
  "/reading": "reading",
  "/guidebook": "guidebook",
  "/spread-builder": "spread-builder",
  "/spin-cycle": "spin-cycle",
};

function viewFromPathname(pathname: string): View {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return PATH_TO_VIEW[normalized] || "home";
}

function appViewPanel(
  stableUi: boolean,
  id: View,
  show: boolean,
  children: ReactNode,
) {
  if (!show) return null;
  if (stableUi) {
    return <div data-app-view={id}>{children}</div>;
  }
  return (
    <motion.div key={id} initial={false}>
      {children}
    </motion.div>
  );
}

export default function AdinkrarotaApp() {
  const router = useRouter();
  const pathname = usePathname();
  const { profile, isAuthenticated, isLoading } = useAuth();
  const currentView = viewFromPathname(pathname);
  const contentRef = useRef<HTMLDivElement>(null);
  
  // Custom spread state
  const [customSpreads, setCustomSpreads] = useState<CustomSpread[]>([]);
  const [activeSpread, setActiveSpread] = useState<CustomSpread | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load spreads from localStorage on mount (client-side only)
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setCustomSpreads(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load custom spreads:", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save spreads to localStorage when they change (client-side only)
  useEffect(() => {
    if (!isLoaded || typeof window === "undefined") return;
    
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customSpreads));
    } catch (e) {
      console.error("Failed to save custom spreads:", e);
    }
  }, [customSpreads, isLoaded]);

  const handleSaveSpread = (spread: CustomSpread) => {
    setCustomSpreads((prev) => {
      const existing = prev.findIndex((s) => s.id === spread.id);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = spread;
        return updated;
      }
      return [...prev, spread];
    });
  };

  const handleDeleteSpread = (id: string) => {
    setCustomSpreads((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUseSpread = (spread: CustomSpread) => {
    setActiveSpread(spread);
  };

  const handleBackToBuilder = () => {
    setActiveSpread(null);
  };

  const handleAnchorReading = (
    cardId: string,
    intent: ReadingHandoffIntent,
  ) => {
    setReadingHandoff(cardId, intent);
    handleNavigate("reading");
  };

  const handleNavigate = (view: View) => {
    setActiveSpread(null); // Reset active spread when navigating

    const path = view === "home" ? "/" : `/${view}`;
    if (typeof window !== "undefined") {
      const normalized =
        window.location.pathname.length > 1 &&
        window.location.pathname.endsWith("/")
          ? window.location.pathname.slice(0, -1)
          : window.location.pathname;
      if (normalized !== path) {
        router.push(path, { scroll: false });
      }
      window.scrollTo({
        top: 0,
        behavior: preferStableUi() ? "auto" : "smooth",
      });
    } else {
      router.push(path, { scroll: false });
    }
  };

  const stableUi = preferStableUi();

  return (
    <div className={`min-h-screen ${stableUi ? "cosmic-bg-static" : "cosmic-bg"}`}>
      {!stableUi && (
        <>
          <ParallaxStarfield />
          <CosmicOrbs />
        </>
      )}

      {/* Navigation */}
      <Navigation currentView={currentView} onNavigate={handleNavigate} />

      {/* Main content */}
      <main ref={contentRef} className="relative z-10 pt-16">
        {(() => {
          const spinAccessState = isLoading
            ? "loading"
            : isAuthenticated && profile?.accountType === "member"
              ? "member"
              : "public";

          const panels = (
            <>
              {appViewPanel(
                stableUi,
                "home",
                currentView === "home",
                <>
                <HeroSection
                  onExplore={() => handleNavigate("gallery")}
                  onReading={() => handleNavigate("reading")}
                  onSpinCycle={() => handleNavigate("spin-cycle")}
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
                          onClick={() => handleNavigate("guidebook")}
                          className="text-primary hover:underline font-medium"
                        >
                          Open Guidebook →
                        </button>
                      </p>
                    </RevealOnScroll>
                  </div>
                </section>
                </>,
              )}

              {appViewPanel(stableUi, "gallery", currentView === "gallery",
                <div className="pt-8">
                  <div className="text-center mb-8 px-6">
                    <h1 className="text-4xl font-bold text-gold-gradient mb-4">
                      The Deck
                    </h1>
                    <p className="text-muted-foreground font-serif max-w-2xl mx-auto">
                      {COIN_PAIRING_LINE}
                    </p>
                  </div>
                  <CardGallery onAnchorReading={handleAnchorReading} />
                </div>
              )}

              {appViewPanel(stableUi, "reading", currentView === "reading",
                <div className="pt-8">
                  <CardReading />
                </div>
              )}

              {appViewPanel(stableUi, "guidebook", currentView === "guidebook",
                <div className="pt-8">
                  <Guidebook />
                </div>
              )}

              {appViewPanel(stableUi, "spin-cycle", currentView === "spin-cycle",
                <SpinCycle accessState={spinAccessState} />,
              )}

              {appViewPanel(stableUi, "spread-builder", currentView === "spread-builder",
                <div className="pt-8 px-6">
                  {activeSpread ? (
                    <CardReading
                      customSpread={activeSpread}
                      onBackToBuilder={handleBackToBuilder}
                    />
                  ) : (
                    <SpreadBuilder
                      existingSpreads={customSpreads}
                      onSave={handleSaveSpread}
                      onDeleteSpread={handleDeleteSpread}
                      onUseSpread={handleUseSpread}
                    />
                  )}
                </div>
              )}
            </>
          );

          if (stableUi) {
            return panels;
          }
          return <AnimatePresence initial={false}>{panels}</AnimatePresence>;
        })()}
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-8 px-6 border-t border-border bg-background/50">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-sm text-muted-foreground font-serif">{FOOTER_LINE}</p>
        </div>
      </footer>
    </div>
  );
}

// Feature card component with 3D hover effect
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
        transition: { duration: 0.3 }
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
