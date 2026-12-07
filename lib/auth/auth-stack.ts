export type AuthStack = "supabase" | "postgres";

/** Default: Supabase. Set ADINKRAROTA_AUTH_STACK=postgres for Drizzle entitlement + Better Auth API. */
export function getAuthStack(): AuthStack {
  const raw = process.env.ADINKRAROTA_AUTH_STACK?.trim().toLowerCase();
  if (raw === "postgres" || raw === "better-auth" || raw === "drizzle") {
    return "postgres";
  }
  return "supabase";
}

export function isPostgresAuthStack(): boolean {
  return getAuthStack() === "postgres";
}

export function isBetterAuthConfigured(): boolean {
  return (
    isPostgresAuthStack() &&
    !!process.env.DATABASE_URL?.trim() &&
    !!process.env.BETTER_AUTH_SECRET?.trim()
  );
}