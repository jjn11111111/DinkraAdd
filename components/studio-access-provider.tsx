"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ContextSubtree } from "@/components/context-subtree";

interface StudioAccessContextValue {
  studioUnlocked: boolean;
  configured: boolean;
  isChecking: boolean;
  refreshStudioStatus: () => Promise<void>;
  unlockWithCode: (code: string) => Promise<{ ok: boolean; error?: string }>;
  lockStudio: () => Promise<void>;
}

const StudioAccessContext = createContext<StudioAccessContextValue | undefined>(
  undefined,
);

export function StudioAccessProvider({ children }: { children: ReactNode }) {
  const [studioUnlocked, setStudioUnlocked] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  const refreshStudioStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/studio/status", { credentials: "include" });
      if (!res.ok) {
        setStudioUnlocked(false);
        setConfigured(false);
        return;
      }
      const data = (await res.json()) as {
        studioUnlocked?: boolean;
        configured?: boolean;
      };
      setStudioUnlocked(Boolean(data.studioUnlocked));
      setConfigured(Boolean(data.configured));
    } catch {
      setStudioUnlocked(false);
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    void refreshStudioStatus();
  }, [refreshStudioStatus]);

  const unlockWithCode = useCallback(
    async (code: string) => {
      const res = await fetch("/api/studio/unlock", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        return { ok: false, error: data.error ?? "Unlock failed." };
      }
      setStudioUnlocked(true);
      setConfigured(true);
      return { ok: true };
    },
    [],
  );

  const lockStudio = useCallback(async () => {
    await fetch("/api/studio/lock", { method: "POST", credentials: "include" });
    setStudioUnlocked(false);
  }, []);

  const value = useMemo(
    () => ({
      studioUnlocked,
      configured,
      isChecking,
      refreshStudioStatus,
      unlockWithCode,
      lockStudio,
    }),
    [
      studioUnlocked,
      configured,
      isChecking,
      refreshStudioStatus,
      unlockWithCode,
      lockStudio,
    ],
  );

  return (
    <StudioAccessContext.Provider value={value}>
      <ContextSubtree>{children}</ContextSubtree>
    </StudioAccessContext.Provider>
  );
}

export function useStudioAccess() {
  const ctx = useContext(StudioAccessContext);
  if (!ctx) {
    throw new Error("useStudioAccess must be used within StudioAccessProvider");
  }
  return ctx;
}