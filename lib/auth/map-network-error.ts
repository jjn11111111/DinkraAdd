/** User-facing copy when Supabase/auth HTTP calls fail at the network layer. */
export const AUTH_NETWORK_ERROR_MESSAGE =
  "Cannot reach the authentication server. Your Supabase project may be paused, deleted, or misconfigured. Ask the site operator to verify NEXT_PUBLIC_SUPABASE_URL in Vercel and that the project is active in Supabase Dashboard.";

export function isLikelyNetworkAuthError(message: string): boolean {
  return /failed to fetch|fetch failed|networkerror|load failed|ENOTFOUND|ECONNREFUSED|network request failed/i.test(
    message,
  );
}

export function mapNetworkAuthError(message: string): string {
  return isLikelyNetworkAuthError(message) ? AUTH_NETWORK_ERROR_MESSAGE : message;
}
