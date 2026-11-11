/** Gallery → reading bridge (sessionStorage · client-only) */

export const READING_HANDOFF_KEY = "adinkrarota-reading-handoff";

export type ReadingHandoffIntent = "single-anchor" | "three-with-anchor";

export interface ReadingHandoffPayload {
  v: 1;
  cardId: string;
  intent: ReadingHandoffIntent;
  createdAt: string;
}

export function setReadingHandoff(
  cardId: string,
  intent: ReadingHandoffIntent = "single-anchor",
): void {
  if (typeof window === "undefined") return;
  const payload: ReadingHandoffPayload = {
    v: 1,
    cardId,
    intent,
    createdAt: new Date().toISOString(),
  };
  sessionStorage.setItem(READING_HANDOFF_KEY, JSON.stringify(payload));
}

export function consumeReadingHandoff(): ReadingHandoffPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(READING_HANDOFF_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(READING_HANDOFF_KEY);
    const parsed = JSON.parse(raw) as ReadingHandoffPayload;
    if (parsed.v !== 1 || !parsed.cardId) return null;
    return parsed;
  } catch {
    return null;
  }
}
