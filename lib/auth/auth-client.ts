"use client";

import { createAuthClient } from "better-auth/react";
import { getBaseUrl } from "@/lib/site-config";

/**
 * Better Auth browser client — use when UI parity lands (see docs/BETTER-AUTH-MIGRATION.md).
 * Supabase remains the default sign-in path until the checklist is complete.
 */
export const betterAuthClient = createAuthClient({
  baseURL: getBaseUrl(),
});