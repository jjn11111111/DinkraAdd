"use client";

import React from "react";

import { motion } from "framer-motion";
import { useAuth } from "./auth-provider";
import { MemberUpsell } from "./member-upsell";
import { useReadingAccess } from "@/hooks/use-reading-access";

interface ReadingGateProps {
  children: React.ReactNode;
  spreadType?: "single" | "three" | "celtic" | "custom";
  /** When true, do not replace the spread with the daily-limit screen (quota applies on save). */
  readingInProgress?: boolean;
  onReadingComplete?: () => void;
}

export function ReadingGate({
  children,
  spreadType = "single",
  readingInProgress = false,
}: ReadingGateProps) {
  const { isLoading, isAuthenticated, profile } = useAuth();
  const access = useReadingAccess(spreadType, readingInProgress);

  const isGuest = profile?.accountType === "guest";
  const showChildren = access.allowed || (readingInProgress && access.reason !== "signin");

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

  if (!showChildren) {
    const variant =
      access.reason === "trial_spent" ||
      access.reason === "member_required" ||
      (access.reason === "yearly_limit" && isGuest)
        ? "upgrade"
        : "limit";

    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 px-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <MemberUpsell
            variant={variant}
            spreadType={
              spreadType === "celtic"
                ? "celtic"
                : spreadType === "three"
                  ? "three"
                  : spreadType === "custom"
                    ? "custom"
                    : undefined
            }
            readingMessage={access.message}
            showUpgrade={isGuest || access.reason === "trial_spent"}
          />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute top-4 right-4 z-20">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card/80 backdrop-blur-sm border border-border text-sm max-w-[min(92vw,20rem)]">
          <div
            className={`w-2 h-2 shrink-0 rounded-full ${access.allowed ? "bg-green-500" : "bg-amber-500"}`}
          />
          <span className="text-muted-foreground font-serif text-xs leading-tight">
            {access.badgeLabel}
          </span>
        </div>
      </div>

      {children}
    </div>
  );
}