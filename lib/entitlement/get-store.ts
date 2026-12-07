import { isPostgresAuthStack } from "@/lib/auth/auth-stack";
import { createDrizzleEntitlementStore } from "@/lib/entitlement/drizzle-store";
import { createSupabaseEntitlementStore } from "@/lib/entitlement/supabase-store";
import type { EntitlementStore } from "@/lib/entitlement/types";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export function getEntitlementStore(): EntitlementStore | null {
  if (isPostgresAuthStack()) {
    return createDrizzleEntitlementStore();
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return null;
  }

  return createSupabaseEntitlementStore(admin);
}