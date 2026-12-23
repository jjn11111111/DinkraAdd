"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  useMemo,
  type ReactNode,
} from "react";
import { ContextSubtree } from "@/components/context-subtree";
import { usePathname } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { syncMembershipFromStripe } from "@/app/actions/membership-sync";
import { ensureUserProfile } from "@/app/actions/ensure-profile";
import { userWantsMembershipCheckout } from "@/lib/auth/registration-intent";
import {
  isDailyDrawSpread,
  isTrialSpread,
  type PremiumTrialFlags,
} from "@/lib/reading-allowance";
import { readingLimitsBypass } from "@/lib/access-bypass";

export type AccountType = "guest" | "member";

const EMPTY_TRIALS: PremiumTrialFlags = { threeUsed: false, celticUsed: false };

export interface UserProfile {
  id: string;
  email: string;
  accountType: AccountType;
  readingsThisYear: number;
  lastReadingDate: string | null;
  yearStarted: number | null;
  birthName?: string;
  birthDate?: string;
  birthPlace?: string;
  birthCountry?: string;
  birthTime?: string;
  gender?: string;
  membershipPurchasedAt?: string;
  stripeCustomerId?: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  canPerformReading: boolean;
  remainingReadings: number;
  readingMessage: string;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  recordReading: (
    spreadType: string,
    spreadName: string,
    cardsData: unknown,
    question?: string,
    options?: { skipQuota?: boolean },
  ) => Promise<string | false>;
  premiumTrials: PremiumTrialFlags;
  refreshPremiumTrials: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Renders portal immediately after session exists; DB profile loads in background. */
function optimisticProfileFromUser(u: User): UserProfile {
  return {
    id: u.id,
    email: u.email || "",
    accountType: "guest",
    readingsThisYear: 0,
    lastReadingDate: null,
    yearStarted: null,
  };
}

function profilesEqual(a: UserProfile | null, b: UserProfile | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.id === b.id &&
    a.email === b.email &&
    a.accountType === b.accountType &&
    a.readingsThisYear === b.readingsThisYear &&
    a.lastReadingDate === b.lastReadingDate &&
    a.yearStarted === b.yearStarted
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [premiumTrials, setPremiumTrials] = useState<PremiumTrialFlags>(EMPTY_TRIALS);
  const [isLoading, setIsLoading] = useState(true);
  /** One automatic Stripe→profile check per page session for guests (avoids duplicate calls). */
  const guestMembershipSyncDone = useRef(false);
  const initAuthFinished = useRef(false);
  const profileHydrateInFlight = useRef<string | null>(null);

  const onPkceCallback =
    pathname === "/auth/callback" ||
    (typeof pathname === "string" && pathname.startsWith("/auth/callback/"));

  const supabase =
    isSupabaseConfigured() && !onPkceCallback ? createClient() : null;

  const fetchProfile = useCallback(async (currentUser: User): Promise<UserProfile> => {
    const userId = currentUser.id;
    const userEmail = currentUser.email || "";

    const resolveAccountType = (
      rowType: string | null | undefined,
    ): AccountType => (rowType === "member" ? "member" : "guest");

    if (!supabase) {
      return {
        id: userId,
        email: userEmail,
        accountType: resolveAccountType(null),
        readingsThisYear: 0,
        lastReadingDate: null,
        yearStarted: null,
      };
    }

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) {
        console.error("Error fetching profile:", error.message);
        return {
          id: userId,
          email: userEmail,
          accountType: resolveAccountType(null),
          readingsThisYear: 0,
          lastReadingDate: null,
          yearStarted: null,
        };
      }

      const currentYear = new Date().getFullYear();
      const readingsThisYear = data.year_started === currentYear
        ? (data.readings_this_year || 0)
        : 0;

      return {
        id: data.id,
        email: data.email || "",
        accountType: resolveAccountType(data.account_type),
        readingsThisYear,
        lastReadingDate: data.last_reading_date,
        yearStarted: data.year_started,
        birthName: data.birth_name || undefined,
        birthDate: data.birth_date || undefined,
        birthPlace: data.birth_place || undefined,
        birthCountry: data.birth_country || undefined,
        birthTime: data.birth_time || undefined,
        gender: data.gender || undefined,
        membershipPurchasedAt: data.membership_purchased_at || undefined,
        stripeCustomerId: data.stripe_customer_id || undefined,
      };
    } catch (err) {
      console.error("Error fetching profile:", err);
      return {
        id: userId,
        email: userEmail,
        accountType: resolveAccountType(null),
        readingsThisYear: 0,
        lastReadingDate: null,
        yearStarted: null,
      };
    }
  }, [supabase]);

  const tryStripeMembershipSync = useCallback(
    async (currentUser: User, userProfile: UserProfile, force = false) => {
      if (userProfile.accountType === "member") return;
      if (
        typeof window !== "undefined" &&
        window.location.pathname.startsWith("/auth/callback")
      ) {
        return;
      }
      const pendingCheckout = userWantsMembershipCheckout(
        currentUser.user_metadata,
      );
      if (!force && !pendingCheckout && guestMembershipSyncDone.current) return;

      try {
        const result = await syncMembershipFromStripe();
        if (result.ok && result.status === "updated_member") {
          guestMembershipSyncDone.current = true;
          applyProfile(await fetchProfile(currentUser));
        } else if (result.ok) {
          guestMembershipSyncDone.current = true;
        } else if (!force) {
          guestMembershipSyncDone.current = false;
          console.warn("Membership sync:", result.error);
        }
      } catch (err) {
        guestMembershipSyncDone.current = false;
        console.warn("Membership sync failed:", err);
      }
    },
    [fetchProfile],
  );

  const refreshPremiumTrials = useCallback(async (userId?: string) => {
    const id = userId ?? user?.id;
    if (!id || !supabase) {
      setPremiumTrials(EMPTY_TRIALS);
      return;
    }
    const { data, error } = await supabase
      .from("readings")
      .select("spread_type")
      .eq("user_id", id)
      .in("spread_type", ["three", "celtic"]);
    if (error) {
      console.warn("Premium trial lookup failed:", error.message);
      return;
    }
    setPremiumTrials({
      threeUsed: data?.some((row) => row.spread_type === "three") ?? false,
      celticUsed: data?.some((row) => row.spread_type === "celtic") ?? false,
    });
  }, [user, supabase]);

  const applyProfile = useCallback((next: UserProfile | null) => {
    setProfile((prev) => (profilesEqual(prev, next) ? prev : next));
  }, []);

  const hydrateProfile = useCallback(
    async (sessionUser: User) => {
      if (profileHydrateInFlight.current === sessionUser.id) return;
      profileHydrateInFlight.current = sessionUser.id;
      try {
        await ensureUserProfile();
        const userProfile = await fetchProfile(sessionUser);
        applyProfile(userProfile);
        void refreshPremiumTrials(sessionUser.id);
        void tryStripeMembershipSync(sessionUser, userProfile);
      } finally {
        profileHydrateInFlight.current = null;
      }
    },
    [applyProfile, fetchProfile, refreshPremiumTrials, tryStripeMembershipSync],
  );

  const refreshProfile = useCallback(async () => {
    if (user) {
      const newProfile = await fetchProfile(user);
      applyProfile(newProfile);
      await refreshPremiumTrials();
      if (newProfile.accountType !== "member") {
        guestMembershipSyncDone.current = false;
        void tryStripeMembershipSync(user, newProfile, true);
      }
    }
  }, [user, fetchProfile, tryStripeMembershipSync, refreshPremiumTrials, applyProfile]);

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    const skipSyncUserFetch =
      typeof window !== "undefined" &&
      window.location.pathname.startsWith("/auth/callback");

    const initAuth = async () => {
      if (skipSyncUserFetch) {
        // Avoid racing PKCE exchange on /auth/callback (getUser + exchange can stall).
        setIsLoading(false);
      } else {
        setIsLoading(true);

        let currentUser: User | null = null;
        try {
          const {
            data: { user },
          } = await supabase.auth.getUser();
          currentUser = user;
          setUser(currentUser);

          if (currentUser) {
            applyProfile(optimisticProfileFromUser(currentUser));
          } else {
            applyProfile(null);
          }
        } catch (error) {
          console.error("Auth initialization error:", error);
        } finally {
          setIsLoading(false);
          initAuthFinished.current = true;
        }

        if (currentUser) {
          void hydrateProfile(currentUser);
        }
      }
    };

    void initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "INITIAL_SESSION") {
        return;
      }
      if (event === "TOKEN_REFRESHED") {
        setUser(session?.user ?? null);
        return;
      }

      setUser(session?.user ?? null);

      if (session?.user) {
        setProfile((prev) => {
          if (prev?.id === session.user.id) return prev;
          const next = optimisticProfileFromUser(session.user);
          return profilesEqual(prev, next) ? prev! : next;
        });
        if (event === "SIGNED_IN" && initAuthFinished.current) {
          void hydrateProfile(session.user);
        } else if (event === "SIGNED_IN" && !initAuthFinished.current) {
          /* initAuth will hydrate */
        } else if (event !== "SIGNED_IN") {
          void hydrateProfile(session.user);
        }
      } else {
        guestMembershipSyncDone.current = false;
        applyProfile(null);
        setPremiumTrials(EMPTY_TRIALS);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, hydrateProfile, applyProfile]);

  const signOut = async () => {
    guestMembershipSyncDone.current = false;
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    applyProfile(null);
    setPremiumTrials(EMPTY_TRIALS);
  };

  const recordReading = async (
    spreadType: string,
    spreadName: string,
    cardsData: unknown,
    question?: string,
    options?: { skipQuota?: boolean },
  ): Promise<string | false> => {
    if (!user || !profile || !supabase) return false;

    const skipQuota =
      options?.skipQuota === true || readingLimitsBypass(profile.email);
    const today = new Date().toISOString().split("T")[0];
    const currentYear = new Date().getFullYear();

    if (!skipQuota) {
      if (spreadType === "custom" && profile.accountType !== "member") {
        return false;
      }
      if (isTrialSpread(spreadType)) {
        if (profile.accountType !== "member") {
          const used =
            spreadType === "three" ? premiumTrials.threeUsed : premiumTrials.celticUsed;
          if (used) return false;
        }
      } else if (isDailyDrawSpread(spreadType)) {
        if (profile.accountType === "guest") {
          const yearlyCount =
            profile.yearStarted === currentYear ? profile.readingsThisYear : 0;
          if (yearlyCount >= 7) return false;
        } else {
          const lastDate = profile.lastReadingDate?.split("T")[0];
          if (lastDate === today) return false;
        }
      }
    }

    const { data: readingData, error: readingError } = await supabase.from("readings").insert({
      user_id: user.id,
      spread_type: spreadType,
      spread_name: spreadName,
      cards: cardsData,
      question: question || null,
    }).select("id").single();

    if (readingError) {
      console.error("Error recording reading:", readingError);
      return false;
    }

    if (!skipQuota && isDailyDrawSpread(spreadType)) {
      const newReadingsThisYear =
        profile.yearStarted === currentYear ? profile.readingsThisYear + 1 : 1;
      const patch: Record<string, unknown> = {
        year_started: currentYear,
        updated_at: new Date().toISOString(),
      };
      if (profile.accountType === "guest") {
        patch.readings_this_year = newReadingsThisYear;
      } else {
        patch.last_reading_date = today;
        patch.readings_this_year = newReadingsThisYear;
      }
      const { error: updateError } = await supabase
        .from("profiles")
        .update(patch)
        .eq("id", user.id);
      if (updateError) {
        console.error("Error updating profile:", updateError);
      }
    }

    await refreshProfile();
    return readingData?.id || false;
  };

  const readingPermissions = useMemo(() => {
    if (!profile) {
      return {
        canPerformReading: false,
        remainingReadings: 0,
        readingMessage: "Please sign in to perform readings",
      };
    }
    const currentYear = new Date().getFullYear();
    const today = new Date().toISOString().split("T")[0];
    if (profile.accountType === "guest") {
      const yearlyCount =
        profile.yearStarted === currentYear ? profile.readingsThisYear : 0;
      const remaining = Math.max(0, 7 - yearlyCount);
      return {
        canPerformReading: remaining > 0,
        remainingReadings: remaining,
        readingMessage:
          remaining > 0
            ? `${remaining} single-card reading${remaining !== 1 ? "s" : ""} remaining this year`
            : "You have used all guest single-card readings this year. Upgrade for a daily draw plus premium spreads.",
      };
    }
    const lastDate = profile.lastReadingDate?.split("T")[0];
    const canRead = lastDate !== today;
    return {
      canPerformReading: canRead,
      remainingReadings: canRead ? 1 : 0,
      readingMessage: canRead
        ? "1 daily single-card draw available"
        : "Today's daily single-card draw is used. Three-card and Celtic are not daily draws—membership unlocks unlimited use after your one free taste.",
    };
  }, [profile]);

  const contextValue = useMemo<AuthContextType>(
    () => ({
      user,
      profile,
      isLoading,
      isAuthenticated: !!user,
      canPerformReading: readingPermissions.canPerformReading,
      remainingReadings: readingPermissions.remainingReadings,
      readingMessage: readingPermissions.readingMessage,
      refreshProfile,
      signOut,
      recordReading,
      premiumTrials,
      refreshPremiumTrials,
    }),
    [
      user,
      profile,
      isLoading,
      readingPermissions,
      refreshProfile,
      signOut,
      recordReading,
      premiumTrials,
      refreshPremiumTrials,
    ],
  );

  return (
    <AuthContext.Provider value={contextValue}>
      <ContextSubtree>{children}</ContextSubtree>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
