"use client";

import Link from "next/link";
import { Crown, Lock, Sparkles, User, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GUEST_PITCH, MEMBER_UPSELL } from "@/lib/site-brand";
import { GUEST_YEARLY_READINGS, PRODUCTS } from "@/lib/products";

export type MemberUpsellVariant = "signin" | "upgrade" | "limit";

interface MemberUpsellProps {
  variant: MemberUpsellVariant;
  spreadType?: "celtic" | "three" | "custom";
  readingMessage?: string;
  /** When false (e.g. member at daily limit), hide upgrade pitch. */
  showUpgrade?: boolean;
}

const memberFeatures = PRODUCTS.find((p) => p.id === "monthly-membership")?.features ?? [];

function TierCards() {
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-card/50 border border-border text-left">
        <div className="flex items-center gap-3 mb-2">
          <User className="w-5 h-5 text-muted-foreground" />
          <span className="font-semibold text-foreground">Guest</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
            Free
          </span>
        </div>
        <p className="text-sm text-muted-foreground">{GUEST_PITCH}</p>
        <p className="text-xs text-muted-foreground mt-2">
          {GUEST_YEARLY_READINGS} saved readings per year · single &amp; three-card spreads
        </p>
      </div>

      <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 text-left">
        <div className="flex items-center gap-3 mb-2">
          <Crown className="w-5 h-5 text-primary" />
          <span className="font-semibold text-foreground">Member</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary">
            $2.22/month
          </span>
        </div>
        <p className="text-sm text-muted-foreground">{MEMBER_UPSELL}</p>
      </div>
    </div>
  );
}

function FeatureList() {
  return (
    <ul className="text-sm text-muted-foreground text-left space-y-1">
      {memberFeatures.map((feature) => (
        <li key={feature}>- {feature}</li>
      ))}
    </ul>
  );
}

export function MemberUpsell({
  variant,
  spreadType,
  readingMessage,
  showUpgrade = true,
}: MemberUpsellProps) {
  if (variant === "signin") {
    return (
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
          <Lock className="w-10 h-10 text-primary" />
        </div>

        <h2 className="text-3xl font-bold text-gold-gradient mb-4">Begin Your Journey</h2>

        <p className="text-muted-foreground font-serif mb-6 leading-relaxed">
          Sign in or register to draw cards. Your readings stay in your journal for reflection.
        </p>

        <TierCards />

        <div className="flex flex-col sm:flex-row gap-3 mt-8">
          <Link href="/auth/login" className="flex-1">
            <Button variant="outline" className="w-full gap-2 bg-transparent">
              Sign In
            </Button>
          </Link>
          <Link href="/auth/register" className="flex-1">
            <Button className="w-full gap-2">
              Register
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (variant === "upgrade") {
    const spreadNote =
      spreadType === "celtic"
        ? "You have used your free Celtic Cross. Membership unlocks unlimited Celtic and three-card readings."
        : spreadType === "three"
          ? "You have used your free three-card spread. Membership unlocks unlimited three-card and Celtic readings."
          : "Custom spreads are for members.";

    return (
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
          <Crown className="w-10 h-10 text-primary" />
        </div>

        <h2 className="text-3xl font-bold text-gold-gradient mb-4">Member Feature</h2>

        <p className="text-muted-foreground font-serif mb-6 leading-relaxed">{spreadNote}</p>

        <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 mb-6">
          <p className="text-sm text-foreground font-medium mb-2">{MEMBER_UPSELL}</p>
          <FeatureList />
        </div>

        <Link href="/membership/checkout">
          <Button className="gap-2">
            <Sparkles className="w-4 h-4" />
            Become a Member
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="text-center max-w-md">
      <div className="w-20 h-20 rounded-full bg-amber-500/20 flex items-center justify-center mx-auto mb-6">
        <Sparkles className="w-10 h-10 text-amber-500" />
      </div>

      <h2 className="text-3xl font-bold text-gold-gradient mb-4">Rest and Reflect</h2>

      <p className="text-muted-foreground font-serif mb-6 leading-relaxed">
        {readingMessage ?? "Your reading allowance for now is complete."}
      </p>

      {showUpgrade && (
        <div className="p-4 rounded-xl bg-primary/10 border border-primary/30 mb-6">
          <p className="text-sm text-foreground font-medium mb-2">Want more guidance?</p>
          <p className="text-sm text-muted-foreground">{MEMBER_UPSELL}</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link href="/portal">
          <Button variant="outline" className="gap-2 bg-transparent">
            Reading History
          </Button>
        </Link>
        {showUpgrade && (
          <Link href="/membership/checkout">
            <Button className="gap-2">
              <Crown className="w-4 h-4" />
              Become a Member
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
