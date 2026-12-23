"use client";

import { SpinCycle } from "@/components/spin-cycle";
import { useAuth } from "@/components/auth-provider";

export default function DeckSpinCyclePage() {
  const { isLoading, isAuthenticated, profile } = useAuth();
  const accessState = isLoading
    ? "loading"
    : isAuthenticated && profile?.accountType === "member"
      ? "member"
      : "public";

  return <SpinCycle accessState={accessState} />;
}