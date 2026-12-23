"use client";

import Link from "next/link";
import { Crown, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";

/** Fixed-width auth controls so sign-in does not shift the whole header. */
import { memo } from "react";

function NavAccountClusterInner({ className = "" }: { className?: string }) {
  const { isAuthenticated, profile, signOut, isLoading } = useAuth();
  const showMembership = profile?.accountType !== "member";

  return (
    <div
      className={`hidden md:flex items-center justify-end gap-2 shrink-0 ${className}`}
    >
      <div className="w-[5.75rem] flex justify-end">
        {showMembership ? (
          <Link href="/pricing">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
              Membership
            </Button>
          </Link>
        ) : (
          <span className="invisible text-sm px-3" aria-hidden>
            Membership
          </span>
        )}
      </div>
      <div className="w-[8.5rem] flex items-center justify-end gap-1">
        {isLoading ? (
          <div className="h-9 w-full max-w-[8.5rem] rounded-md bg-muted/40" aria-hidden />
        ) : isAuthenticated ? (
          <>
            <Link href="/portal" className="min-w-0 flex-1">
              <Button variant="ghost" size="sm" className="gap-2 max-w-full px-2">
                {profile?.accountType === "member" ? (
                  <Crown className="w-4 h-4 text-primary shrink-0" />
                ) : (
                  <User className="w-4 h-4 shrink-0" />
                )}
                <span className="truncate hidden sm:inline max-w-[4.5rem]">
                  {profile?.email?.split("@")[0] || "Portal"}
                </span>
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={signOut}
              className="shrink-0"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </>
        ) : (
          <Link href="/auth/login" className="w-full flex justify-end">
            <Button variant="ghost" size="sm">
              Sign In
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}

export const NavAccountCluster = memo(NavAccountClusterInner);