import type { SupabaseClient } from "@supabase/supabase-js";
import { syncAuthMembershipMetadata } from "@/lib/auth/sync-auth-membership-metadata";
import type {
  DowngradeGuestInput,
  EntitlementStore,
  PromoteMemberInput,
} from "@/lib/entitlement/types";

export function createSupabaseEntitlementStore(
  admin: SupabaseClient,
): EntitlementStore {
  return {
    async promoteToMember(input: PromoteMemberInput) {
      const { error } = await admin
        .from("profiles")
        .update({
          account_type: "member",
          membership_purchased_at: input.membershipPurchasedAt,
          stripe_customer_id: input.stripeCustomerId,
          stripe_payment_id: input.stripeSubscriptionId,
          updated_at: new Date().toISOString(),
        })
        .eq("id", input.userId);

      if (error) {
        throw error;
      }

      await syncAuthMembershipMetadata(admin, input.userId, "member");
    },

    async downgradeByStripeRefs(input: DowngradeGuestInput) {
      let query = admin.from("profiles").select("id");

      if (input.stripeCustomerId) {
        query = query.eq("stripe_customer_id", input.stripeCustomerId);
      } else if (input.stripeSubscriptionId) {
        query = query.eq("stripe_payment_id", input.stripeSubscriptionId);
      } else {
        return [];
      }

      const { data: profiles, error } = await query;
      if (error) {
        throw error;
      }

      const userIds = (profiles ?? []).map((p) => p.id);
      if (userIds.length === 0) {
        return [];
      }

      const { error: updateError } = await admin
        .from("profiles")
        .update({
          account_type: "guest",
          updated_at: new Date().toISOString(),
        })
        .in("id", userIds);

      if (updateError) {
        throw updateError;
      }

      await Promise.all(
        userIds.map((id) => syncAuthMembershipMetadata(admin, id, "guest")),
      );

      return userIds;
    },
  };
}