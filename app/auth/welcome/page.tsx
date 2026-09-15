"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { userWantsMembershipCheckout } from "@/lib/auth/registration-intent";
import { Button } from "@/components/ui/button";
import { GUEST_YEARLY_READINGS } from "@/lib/products";
import {
  GUEST_PITCH,
  KAIRIS_ONE_LINER,
  MEMBER_PROMISE,
  MEMBER_UPSELL,
} from "@/lib/site-brand";
import {
  Sparkles,
  Star,
  BookOpen,
  ArrowRight,
  Shield,
  CheckCircle,
} from "lucide-react";

export default function WelcomePage() {
  const router = useRouter();
  const [userName, setUserName] = useState<string>("");
  const [isMember, setIsMember] = useState(false);
  const [pendingCheckout, setPendingCheckout] = useState(false);

  useEffect(() => {
    async function loadUser() {
      const supabase = createClient();
      if (!supabase) {
        router.push("/");
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth/login");
        return;
      }

      const name = user.user_metadata?.birth_name || user.email?.split("@")[0] || "Seeker";
      setUserName(name);

      const { data: profile } = await supabase
        .from("profiles")
        .select("account_type")
        .eq("id", user.id)
        .maybeSingle();

      setIsMember(profile?.account_type === "member");
      setPendingCheckout(userWantsMembershipCheckout(user.user_metadata));
    }
    loadUser();
  }, [router]);

  const primaryHref = pendingCheckout && !isMember ? "/membership/checkout" : "/reading";
  const primaryLabel =
    pendingCheckout && !isMember ? "Complete Membership Checkout" : "Draw Your First Reading";

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg, hsl(var(--foreground) / 0.08) 0 1px, transparent 1px 32px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-full max-w-2xl relative z-10"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-8 rounded-2xl bg-card border border-primary/20 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20 mb-6"
          >
            <CheckCircle className="w-10 h-10 text-primary" />
          </motion.div>

          <h1 className="text-3xl font-bold text-gold-gradient mb-2">Welcome, {userName}</h1>
          <p className="text-lg text-foreground font-serif mb-2">Your email is verified</p>
          <p className="text-muted-foreground mb-6 font-serif">
            {isMember ? MEMBER_PROMISE : GUEST_PITCH}
          </p>

          <div className="grid md:grid-cols-3 gap-4 mb-8 text-left">
            <div className="p-4 rounded-xl bg-secondary/30 border border-border">
              <Sparkles className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold text-foreground text-sm mb-1">Readings</h3>
              <p className="text-xs text-muted-foreground">
                {isMember ? "One reading per day" : `${GUEST_YEARLY_READINGS} free readings per year`}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-secondary/30 border border-border">
              <BookOpen className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold text-foreground text-sm mb-1">Guidebook</h3>
              <p className="text-xs text-muted-foreground">All 78 Tarot–Adinkra fusions</p>
            </div>
            <div className="p-4 rounded-xl bg-secondary/30 border border-border">
              <Sparkles className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold text-foreground text-sm mb-1">KaiRis</h3>
              <p className="text-xs text-muted-foreground">{KAIRIS_ONE_LINER}</p>
            </div>
          </div>

          <div className="space-y-3">
            <Button asChild className="w-full gap-2" size="lg">
              <Link href={primaryHref}>
                {pendingCheckout && !isMember ? (
                  <Star className="w-4 h-4" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                {primaryLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>

            <div className="flex gap-3">
              <Button asChild variant="outline" className="flex-1 bg-transparent">
                <Link href="/guidebook">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Guidebook
                </Link>
              </Button>
              <Button asChild variant="outline" className="flex-1 bg-transparent">
                <Link href="/portal">Portal</Link>
              </Button>
            </div>

            {!isMember && !pendingCheckout && (
              <div className="pt-4 border-t border-border mt-4">
                <p className="text-sm text-muted-foreground mb-3 font-serif">{MEMBER_UPSELL}</p>
                <Button asChild variant="secondary" className="w-full gap-2">
                  <Link href="/membership/checkout">
                    <Star className="w-4 h-4" />
                    Become a Member — $2.22/month
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-8 text-center"
        >
          <div className="flex items-center justify-center gap-4 mb-3">
            <Shield className="w-4 h-4 text-primary/50" />
            <p className="text-xs text-muted-foreground">
              Your data is protected. We never sell or share your information.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
