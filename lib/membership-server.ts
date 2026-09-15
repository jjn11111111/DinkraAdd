import type { SupabaseClient } from "@supabase/supabase-js";

/** Authoritative membership check — profiles row only (never user_metadata). */
export async function isProfileMember(
  supabase: SupabaseClient,
  userId: string,
): Promise<boolean> {
  const { data: profile } = await supabase
    .from("profiles")
    .select("account_type")
    .eq("id", userId)
    .single();

  return profile?.account_type === "member";
}

export const MEMBERSHIP_REQUIRED_MESSAGE =
  "This feature is available with Membership ($2.22/month).";
