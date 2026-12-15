/** User-facing copy when Supabase/auth HTTP calls fail at the network layer. */
export const AUTH_NETWORK_ERROR_MESSAGE =
  "Cannot reach the authentication server. Your Supabase project may be paused, deleted, or misconfigured. Ask the site operator to verify NEXT_PUBLIC_SUPABASE_URL in Vercel and that the project is active in Supabase Dashboard.";

export function isLikelyNetworkAuthError(message: string): boolean {
  return /failed to fetch|fetch failed|networkerror|load failed|ENOTFOUND|ECONNREFUSED|network request failed/i.test(
    message,
  );
}

/** Supabase JS client when the API host returns an HTML page (wrong URL, paused project, proxy). */
export function isSupabaseHtmlResponseError(message: string): boolean {
  return /unexpected token.*<!doctype|is not valid json/i.test(message);
}

export const SUPABASE_HTML_RESPONSE_MESSAGE =
  "Authentication server returned a web page instead of JSON. In Vercel, set NEXT_PUBLIC_SUPABASE_URL to your Supabase project URL (https://YOUR_REF.supabase.co), not this site's domain. In Supabase Dashboard, confirm the project is not paused, then redeploy.";

export function mapNetworkAuthError(message: string): string {
  if (isLikelyNetworkAuthError(message)) return AUTH_NETWORK_ERROR_MESSAGE;
  if (isSupabaseHtmlResponseError(message)) return SUPABASE_HTML_RESPONSE_MESSAGE;
  return message;
}