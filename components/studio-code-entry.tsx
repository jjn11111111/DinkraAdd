"use client";

import { useState } from "react";
import { KeyRound, Lock, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStudioAccess } from "@/components/studio-access-provider";

export function StudioCodeEntry({ compact = false }: { compact?: boolean }) {
  const { studioUnlocked, configured, isChecking, unlockWithCode, lockStudio } =
    useStudioAccess();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isChecking) {
    return null;
  }

  if (!configured) {
    return null;
  }

  if (studioUnlocked) {
    return (
      <div
        className={
          compact
            ? "flex items-center gap-2 text-xs text-primary"
            : "p-4 rounded-xl border border-primary/30 bg-primary/5 text-center"
        }
      >
        <Unlock className="w-4 h-4 shrink-0" />
        <span className="font-serif text-foreground">Studio all-access active</span>
        {!compact && (
          <p className="text-xs text-muted-foreground mt-2 w-full">
            All spreads and daily limits are open for this browser session.
          </p>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="ml-auto text-xs"
          onClick={() => void lockStudio()}
        >
          Lock
        </Button>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const result = await unlockWithCode(code);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error ?? "Code rejected.");
      return;
    }
    setCode("");
  }

  return (
    <form
      onSubmit={submit}
      className={
        compact
          ? "flex flex-wrap items-center gap-2"
          : "p-4 rounded-xl border border-border bg-card/50 space-y-3"
      }
    >
      {!compact && (
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <KeyRound className="w-4 h-4 text-primary" />
          Studio all-access code
        </div>
      )}
      {!compact && (
        <p className="text-xs text-muted-foreground font-serif text-left">
          Enter the code from your deployment env to unlock every spread without daily caps on this device.
        </p>
      )}
      <input
        type="password"
        autoComplete="off"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder={compact ? "All-access code" : "Enter code"}
        className="flex-1 min-w-[12rem] rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
      />
      <Button type="submit" size="sm" disabled={submitting || !code.trim()} className="gap-1">
        <Lock className="w-3.5 h-3.5" />
        Unlock
      </Button>
      {error && <p className="w-full text-xs text-destructive text-left">{error}</p>}
    </form>
  );
}