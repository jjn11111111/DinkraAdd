"use client";

import { useState } from "react";
import { Menu, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AISettingsModal } from "@/components/ai-settings-modal";
import { NavAccountCluster } from "@/components/nav-account-cluster";
import { NavMobileMenu } from "@/components/nav-mobile-menu";
import { NAV_ITEMS, navItemClass } from "@/components/navigation-config";
import type { DeckView } from "@/lib/deck-routes";

type DeckNavBarProps = {
  currentView: DeckView;
  onNavigate: (view: DeckView) => void;
};

export function DeckNavBar({ currentView, onNavigate }: DeckNavBarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showAISettings, setShowAISettings] = useState(false);

  return (
  <>
    <div className="grid w-full max-w-7xl mx-auto px-6 h-16 grid-cols-[auto_minmax(0,1fr)_15rem] items-center gap-3">
      <button
        type="button"
        onClick={() => onNavigate("home")}
        className="flex items-center gap-3 group rounded-md justify-self-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="w-8 h-8 rounded-full border border-primary/50 flex items-center justify-center group-hover:border-primary transition-colors">
          <span className="text-sm font-serif text-gold-gradient">A</span>
        </div>
        <span className="text-lg font-semibold tracking-wider text-gold-gradient hidden sm:block">
          ADINKRAROTA
        </span>
      </button>

      <div className="hidden md:flex items-center justify-center gap-1 min-w-0 overflow-x-auto">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.view}
            type="button"
            onClick={() => onNavigate(item.view)}
            className={navItemClass(currentView, item)}
          >
            {item.label}
            {currentView === item.view && (
              <span
                className="pointer-events-none absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full"
                aria-hidden
              />
            )}
          </button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowAISettings(true)}
          className="ml-1 gap-2 shrink-0 text-muted-foreground hover:text-primary"
          title="AI model & connection settings (use AI Insight during a reading to chat)"
        >
          <Sparkles className="w-4 h-4" />
          <span className="hidden lg:inline">AI Settings</span>
        </Button>
      </div>

      <div className="flex items-center justify-end gap-2 justify-self-end w-full">
        <NavAccountCluster />
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden shrink-0"
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>
    </div>

    {isMobileMenuOpen && (
      <div className="md:hidden border-t border-border bg-background">
        <NavMobileMenu
          currentView={currentView}
          onNavigate={onNavigate}
          onClose={() => setIsMobileMenuOpen(false)}
          onOpenAISettings={() => setShowAISettings(true)}
        />
      </div>
    )}

    <AISettingsModal isOpen={showAISettings} onClose={() => setShowAISettings(false)} />
  </>
  );
}