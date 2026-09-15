import { CANONICAL_SITE_URL } from "@/lib/site-brand";

// Central site configuration
// NEXT_PUBLIC_BASE_URL should match CANONICAL_SITE_URL in production.

export function getConfiguredSiteOrigin(): string | null {
  const raw = process.env.NEXT_PUBLIC_BASE_URL?.trim();
  if (!raw) return null;
  const withScheme = raw.includes("://") ? raw : `https://${raw}`;
  try {
    return new URL(withScheme).origin;
  } catch {
    return null;
  }
}

export function getCanonicalSiteOrigin(): string {
  return CANONICAL_SITE_URL.replace(/\/$/, "");
}

export function getBaseUrl(): string {
  if (typeof window !== "undefined") {
    const current = window.location.origin;
    const envRaw = process.env.NEXT_PUBLIC_BASE_URL?.trim();
    if (envRaw) {
      try {
        const envUrl = new URL(
          envRaw.includes("://") ? envRaw : `https://${envRaw}`,
        );
        if (envUrl.origin === current) {
          return envUrl.origin;
        }
      } catch {
        /* use current */
      }
    }
    return current;
  }

  const configured = getConfiguredSiteOrigin();
  if (configured) {
    return configured;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }

  return getCanonicalSiteOrigin();
}
