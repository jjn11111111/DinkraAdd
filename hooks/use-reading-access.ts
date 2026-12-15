"use client";

import { useAuth } from "@/components/auth-provider";
import { useStudioAccess } from "@/components/studio-access-provider";
import { readingLimitsBypass } from "@/lib/access-bypass";
import {
  spreadAccess,
  type GateSpreadType,
  type SpreadAccess,
} from "@/lib/reading-allowance";

export function useReadingAccess(
  spreadType: GateSpreadType,
  readingInProgress = false,
): SpreadAccess & { bypass: boolean; readingInProgress: boolean } {
  const { profile, premiumTrials } = useAuth();
  const { studioUnlocked } = useStudioAccess();

  const bypass =
    studioUnlocked || readingLimitsBypass(profile?.email);

  if (!profile) {
    return {
      allowed: false,
      reason: "signin",
      message: "Please sign in to perform readings",
      badgeLabel: "Sign in required",
      bypass,
      readingInProgress,
    };
  }

  if (bypass) {
    return {
      allowed: true,
      reason: "ok",
      message: "Studio all-access — all spreads unlocked.",
      badgeLabel: "Studio all-access",
      bypass,
      readingInProgress,
    };
  }

  const access = spreadAccess({
    spreadType,
    accountType: profile.accountType,
    trials: premiumTrials,
    readingsThisYear: profile.readingsThisYear,
    yearStarted: profile.yearStarted,
    lastReadingDate: profile.lastReadingDate,
  });

  if (!access.allowed && readingInProgress) {
    return { ...access, bypass, readingInProgress };
  }

  return { ...access, bypass, readingInProgress };
}