import type { SupabaseClient } from "@supabase/supabase-js";

/** Keep auth user_metadata aligned with profiles after Stripe webhooks. */
export async function syncAuthMembershipMetadata(
  admin: SupabaseClient,
  userId: string,
  accountType: "guest" | "member",
): Promise<void> {
  const { data, error } = await admin.auth.admin.getUserById(userId);
  if (error || !data.user) {
    console.error("syncAuthMembershipMetadata getUserById:", error?.message);
    return;
  }

  const meta = { ...(data.user.user_metadata ?? {}) };
  meta.account_type = accountType;

  if (accountType === "member") {
    delete meta.registration_intent;
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(userId, {
    user_metadata: meta,
  });

  if (updateError) {
    console.error("syncAuthMembershipMetadata updateUserById:", updateError.message);
  }
}
