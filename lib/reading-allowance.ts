import type { AccountType } from "@/components/auth-provider";
import { GUEST_YEARLY_READINGS, MEMBER_DAILY_READINGS } from "@/lib/products";

export type GateSpreadType = "single" | "three" | "celtic" | "custom";

export type PremiumTrialFlags = {
  threeUsed: boolean;
  celticUsed: boolean;
};

export type SpreadAccessReason =
  | "ok"
  | "signin"
  | "member_required"
  | "trial_spent"
  | "daily_limit"
  | "yearly_limit";

export interface SpreadAccess {
  allowed: boolean;
  reason: SpreadAccessReason;
  message: string;
  /** Shown in the reading gate badge (daily / trial hint). */
  badgeLabel: string;
}

export function isDailyDrawSpread(spreadType: string): boolean {
  return spreadType === "single";
}

export function isTrialSpread(spreadType: string): boolean {
  return spreadType === "three" || spreadType === "celtic";
}

export function dailySingleAccess(
  accountType: AccountType,
  readingsThisYear: number,
  yearStarted: number | null,
  lastReadingDate: string | null,
): Pick<SpreadAccess, "allowed" | "message" | "badgeLabel"> {
  const currentYear = new Date().getFullYear();
  const today = new Date().toISOString().split("T")[0];

  if (accountType === "guest") {
    const yearlyCount = yearStarted === currentYear ? readingsThisYear : 0;
    const remaining = Math.max(0, GUEST_YEARLY_READINGS - yearlyCount);
    return {
      allowed: remaining > 0,
      message:
        remaining > 0
          ? `${remaining} single-card reading${remaining !== 1 ? "s" : ""} left this year`
          : "You have used all guest single-card readings this year. Upgrade to Member for a daily draw.",
      badgeLabel:
        remaining > 0
          ? `${remaining} daily draw${remaining !== 1 ? "s" : ""} (single card)`
          : "0 daily draws available",
    };
  }

  const lastDate = lastReadingDate?.split("T")[0];
  const allowed = lastDate !== today;
  return {
    allowed,
    message: allowed
      ? `${MEMBER_DAILY_READINGS} daily single-card draw available`
      : "You have used today's daily draw (single card). Three-card and Celtic spreads are separate—membership unlocks unlimited use after your one-time free taste.",
    badgeLabel: allowed
      ? "1 daily draw (single card)"
      : "Daily draw used · premium spreads separate",
  };
}

export function spreadAccess(args: {
  spreadType: GateSpreadType;
  accountType: AccountType;
  trials: PremiumTrialFlags;
  readingsThisYear: number;
  yearStarted: number | null;
  lastReadingDate: string | null;
}): SpreadAccess {
  const { spreadType, accountType, trials } = args;

  if (spreadType === "custom") {
    if (accountType === "member") {
      return {
        allowed: true,
        reason: "ok",
        message: "Custom spreads are included with membership.",
        badgeLabel: "Member · custom spreads",
      };
    }
    return {
      allowed: false,
      reason: "member_required",
      message: "Custom spreads are for members.",
      badgeLabel: "Members only",
    };
  }

  if (spreadType === "three" || spreadType === "celtic") {
    if (accountType === "member") {
      const label =
        spreadType === "celtic" ? "Celtic Cross" : "Three-card spread";
      return {
        allowed: true,
        reason: "ok",
        message: `${label} does not use your daily single-card draw.`,
        badgeLabel: "Member · unlimited premium spreads",
      };
    }

    const used = spreadType === "three" ? trials.threeUsed : trials.celticUsed;
    const label =
      spreadType === "celtic" ? "Celtic Cross" : "Three-card spread";
    if (!used) {
      return {
        allowed: true,
        reason: "ok",
        message: `One free ${label.toLowerCase()}—then membership unlocks unlimited use.`,
        badgeLabel: `1 free ${label.toLowerCase()} remaining`,
      };
    }
    return {
      allowed: false,
      reason: "trial_spent",
      message: `You have used your free ${label.toLowerCase()}. Become a member for unlimited three-card and Celtic Cross readings.`,
      badgeLabel: "Free trial used",
    };
  }

  const daily = dailySingleAccess(
    accountType,
    args.readingsThisYear,
    args.yearStarted,
    args.lastReadingDate,
  );
  return {
    allowed: daily.allowed,
    reason: daily.allowed ? "ok" : accountType === "guest" ? "yearly_limit" : "daily_limit",
    message: daily.message,
    badgeLabel: daily.badgeLabel,
  };
}