import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getBaseUrl } from "@/lib/site-config";
import { getDb } from "@/lib/db/client";
import { betterAuthSchema } from "@/lib/db/schema";
import { isBetterAuthConfigured } from "@/lib/auth/auth-stack";

function resolveBetterAuthBaseUrl(): string {
  const fromEnv = process.env.BETTER_AUTH_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return getBaseUrl().replace(/\/$/, "");
}

export function createBetterAuth() {
  if (!isBetterAuthConfigured()) {
    return null;
  }

  const db = getDb();
  if (!db) {
    return null;
  }

  const secret = process.env.BETTER_AUTH_SECRET!.trim();

  return betterAuth({
    secret,
    baseURL: resolveBetterAuthBaseUrl(),
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: betterAuthSchema,
    }),
    emailAndPassword: {
      enabled: true,
    },
  });
}

let cachedAuth: ReturnType<typeof createBetterAuth> | undefined;

export function getBetterAuth() {
  if (cachedAuth === undefined) {
    cachedAuth = createBetterAuth();
  }
  return cachedAuth;
}