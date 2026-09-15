"use client";

import React from "react";

import { motion } from "framer-motion";
import { useAuth } from "./auth-provider";
import { MemberUpsell } from "./member-upsell";

interface ReadingGateProps {
  children: React.ReactNode;
  spreadType?: "single" | "three" | "celtic" | "custom";
  onReadingComplete?: () => void;
}

export function ReadingGate({ children, spreadType = "single" }: ReadingGateProps) {
  const {
    isLoading,
    isAuthenticated,
    profile,
    canPerformReading,
    remainingReadings,
    readingMessage,
  } = useAuth();

  const requiresMember = spreadType === "celtic" || spreadType === "custom";
  const isGuest = profile?.accountType === "guest";
  const needsUpgrade = requiresMember && isGuest;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <motion.div
          className="w-16 h-16 rounded-full border-2 border-primary border-t-transparent"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
        <p className="text-muted-foreground font-serif">Consulting the cosmos...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 px-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <MemberUpsell variant="signin" />
        </motion.div>
      </div>
    );
  }

  if (needsUpgrade) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 px-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <MemberUpsell
            variant="upgrade"
            spreadType={spreadType === "celtic" ? "celtic" : "custom"}
          />
        </motion.div>
      </div>
    );
  }

  if (!canPerformReading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 px-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <MemberUpsell
            variant="limit"
            readingMessage={readingMessage}
            showUpgrade={isGuest}
          />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute top-4 right-4 z-20">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card/80 backdrop-blur-sm border border-border text-sm">
          <div
            className={`w-2 h-2 rounded-full ${canPerformReading ? "bg-green-500" : "bg-amber-500"}`}
          />
          <span className="text-muted-foreground font-serif">
            {typeof remainingReadings === "number"
              ? `${remainingReadings} reading${remainingReadings !== 1 ? "s" : ""} available`
              : "Unlimited readings"}
          </span>
        </div>
      </div>

      {children}
    </div>
  );
}
