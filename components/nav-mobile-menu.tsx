"use client";

import Link from "next/link";
import { Sparkles, LogOut } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import type { DeckView } from "@/lib/deck-routes";
import { NAV_ITEMS } from "@/components/navigation-config";

export function NavMobileMenu({
  currentView,
  onNavigate,
  onClose,
  onOpenAISettings,
}: {
  currentView: DeckView;
  onNavigate: (view: DeckView) => void;
  onClose: () => void;
  onOpenAISettings: () => void;
}) {
  const { isAuthenticated, profile, signOut } = useAuth();

  return (
    <div className="px-6 py-4 space-y-2">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.view}
          type="button"
          onClick={() => {
            onNavigate(item.view);
            onClose();
          }}
          className={`block w-full text-left px-4 py-2 rounded-md font-serif transition-colors ${
            currentView === item.view
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-accent"
          }`}
        >
          {item.label}
        </button>
      ))}
      {profile?.accountType !== "member" && (
        <Link
          href="/pricing"
          onClick={onClose}
          className="block w-full text-left px-4 py-2 rounded-md font-serif text-muted-foreground hover:bg-accent"
        >
          Membership
        </Link>
      )}
      <button
        type="button"
        onClick={() => {
          onOpenAISettings();
          onClose();
        }}
        className="block w-full text-left px-4 py-2 rounded-md font-serif text-muted-foreground hover:bg-accent"
        title="Choose AI model (use AI Insight in Reading to chat)"
      >
        <Sparkles className="w-4 h-4 inline mr-2" />
        AI Settings
      </button>
      {isAuthenticated && (
        <button
          type="button"
          onClick={() => {
            signOut();
            onClose();
          }}
          className="block w-full text-left px-4 py-2 rounded-md font-serif text-destructive hover:bg-destructive/10"
        >
          <LogOut className="w-4 h-4 inline mr-2" />
          Sign Out
        </button>
      )}
    </div>
  );
}