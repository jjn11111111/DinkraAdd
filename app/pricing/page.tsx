"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Check, Sparkles, Star, Shield, Crown, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PRODUCTS,
  GUEST_YEARLY_READINGS,
  DATA_PLEDGE,
  MEMBER_AI_FOOTNOTE,
} from "@/lib/products";
import {
  DECK_WAITLIST_EMAIL,
  FUSION_BLURB,
  FUSION_HEADLINE,
  FUTURE_OFFERINGS,
  GUEST_PITCH,
  MEMBER_PROMISE,
} from "@/lib/site-brand";
import { useMouseParallax } from "@/hooks/use-parallax";

export default function PricingPage() {
  const product = PRODUCTS.find((p) => p.id === "monthly-membership");
  const mousePosition = useMouseParallax({ strength: 20, easing: 0.04 });

  const guestFeatures = [
    "Full 78-card gallery and guidebook",
    "Daily wisdom (public)",
    `${GUEST_YEARLY_READINGS} saved readings per year`,
    "Single-card and 3-card spreads",
    "Explore the fusion free — no credit card",
  ];

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Parallax background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Base pattern with mouse parallax */}
        <motion.div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg, hsl(var(--foreground) / 0.08) 0 1px, transparent 1px 32px)",
            backgroundSize: "32px 32px",
            transform: `translate(${mousePosition.x * 0.05}px, ${mousePosition.y * 0.05}px)`,
          }}
        />
        
        {/* Floating orbs */}
        <motion.div
          className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
          style={{
            transform: `translate(${mousePosition.x * 0.3}px, ${mousePosition.y * 0.3}px)`,
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-40 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl"
          style={{
            transform: `translate(${mousePosition.x * -0.25}px, ${mousePosition.y * -0.25}px)`,
          }}
          animate={{
            scale: [1.1, 1, 1.1],
            opacity: [0.08, 0.12, 0.08],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-12">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/20 mb-4">
            <Star className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-gold-gradient mb-3">
            {FUSION_HEADLINE}
          </h1>
          <p className="text-muted-foreground font-serif text-base max-w-xl mx-auto mb-3">
            {FUSION_BLURB}
          </p>
          <p className="text-foreground font-serif text-sm max-w-lg mx-auto font-medium">
            {MEMBER_PROMISE}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/membership/checkout">
              <Button size="lg" className="gap-2 w-full sm:w-auto">
                <Crown className="w-4 h-4" />
                Become a member — $2.22/mo
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                Register free
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Guest Tier */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            whileHover={{ 
              y: -8,
              transition: { duration: 0.3 }
            }}
            className="p-6 rounded-2xl bg-card border border-border relative overflow-hidden group"
          >
            {/* Hover glow effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-muted/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
            <div className="flex items-center gap-3 mb-4">
              <Users className="w-6 h-6 text-muted-foreground" />
              <h2 className="text-xl font-semibold text-foreground">Guest</h2>
            </div>

            <div className="mb-6">
              <span className="text-4xl font-bold text-foreground">Free</span>
            </div>

            <p className="text-muted-foreground mb-6 font-serif">
              {GUEST_PITCH}
            </p>

            <div className="space-y-3 mb-8">
              {guestFeatures.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{feature}</span>
                </div>
              ))}
            </div>

            <Link href="/auth/register">
              <Button variant="outline" className="w-full">
                Register as Guest
              </Button>
            </Link>
          </motion.div>

          {/* Member Tier */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            whileHover={{ 
              y: -8,
              scale: 1.02,
              transition: { duration: 0.3 }
            }}
            className="p-6 rounded-2xl bg-card border-2 border-primary relative overflow-hidden group"
          >
            {/* Animated glow effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 opacity-50 group-hover:opacity-100 transition-opacity duration-500"
            />
            <motion.div
              className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-500"
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
              }}
              transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            />
            
            {/* Recommended badge */}
            <motion.div 
              className="absolute top-0 right-0 bg-primary text-primary-foreground px-4 py-1 text-xs font-medium rounded-bl-lg"
              animate={{
                boxShadow: [
                  "0 0 10px rgba(233, 30, 140, 0.3)",
                  "0 0 20px rgba(233, 30, 140, 0.5)",
                  "0 0 10px rgba(233, 30, 140, 0.3)",
                ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              Recommended
            </motion.div>

            <div className="flex items-center gap-3 mb-4">
              <Crown className="w-6 h-6 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">
                {product?.name}
              </h2>
            </div>

            <div className="mb-6">
              <span className="text-4xl font-bold text-primary">$2.22</span>
              <span className="text-muted-foreground ml-2">per month</span>
            </div>

            <p className="text-muted-foreground mb-6 font-serif">
              {product?.description}
            </p>

            <div className="space-y-3 mb-8">
              {(product?.features ?? []).map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-foreground">{feature}</span>
                </div>
              ))}
            </div>

            <Link href="/membership/checkout">
              <Button className="w-full gap-2">
                <Sparkles className="w-4 h-4" />
                Become a Member
              </Button>
            </Link>
            <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
              {MEMBER_AI_FOOTNOTE}
            </p>
          </motion.div>
        </div>

        {/* Future offerings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mb-16"
        >
          <h3 className="text-lg font-semibold text-foreground text-center mb-6">
            On the horizon
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {FUTURE_OFFERINGS.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-xl bg-card/50 border border-border/80"
              >
                <span className="text-xs uppercase tracking-wider text-primary font-medium">
                  {item.status}
                </span>
                <h4 className="text-base font-semibold text-foreground mt-2 mb-2">
                  {item.name}
                </h4>
                <p className="text-sm text-muted-foreground font-serif leading-relaxed">
                  {item.id === "physical-deck" ? (
                    <>
                      Join the waitlist:{" "}
                      <a
                        href={`mailto:${DECK_WAITLIST_EMAIL}?subject=Physical%20deck%20waitlist`}
                        className="text-primary hover:underline"
                      >
                        {DECK_WAITLIST_EMAIL}
                      </a>
                    </>
                  ) : (
                    item.description
                  )}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Data Protection Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="p-8 rounded-2xl bg-secondary/30 border border-border"
        >
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-6 h-6 text-primary" />
            <h3 className="text-xl font-semibold text-foreground">
              Your Data is Protected
            </h3>
          </div>
          
          <div className="prose prose-sm prose-invert max-w-none">
            <p className="text-muted-foreground font-serif whitespace-pre-line leading-relaxed">
              {DATA_PLEDGE}
            </p>
          </div>
        </motion.div>

        {/* FAQ or Additional Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 text-center"
        >
          <p className="text-muted-foreground mb-4">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
          <p className="text-sm text-muted-foreground">
            Questions? Contact us at support@adinkrarota.com
          </p>
        </motion.div>
      </div>
    </div>
  );
}
