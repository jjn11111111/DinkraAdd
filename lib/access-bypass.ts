/**
 * Full reading access for lab/studio or named owner emails (comma-separated).
 * Set NEXT_PUBLIC_READING_BYPASS_EMAILS on Vercel for production owner bypass only.
 */
export function readingLimitsBypass(email: string | undefined): boolean {
  if (process.env.NEXT_PUBLIC_STUDIO_OPEN_ACCESS === "true") {
    return true;
  }
  const raw = process.env.NEXT_PUBLIC_READING_BYPASS_EMAILS;
  if (!raw || !email) return false;
  const normalized = email.trim().toLowerCase();
  return raw
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
    .includes(normalized);
}