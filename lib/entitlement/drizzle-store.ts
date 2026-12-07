import { eq, or } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { profiles } from "@/lib/db/schema";
import type {
  DowngradeGuestInput,
  EntitlementStore,
  PromoteMemberInput,
} from "@/lib/entitlement/types";

export function createDrizzleEntitlementStore(): EntitlementStore {
  return {
    async promoteToMember(input: PromoteMemberInput) {
      const db = getDb();
      if (!db) {
        throw new Error("DATABASE_URL is not configured");
      }

      await db
        .update(profiles)
        .set({
          accountType: "member",
          membershipPurchasedAt: new Date(input.membershipPurchasedAt),
          stripeCustomerId: input.stripeCustomerId,
          stripePaymentId: input.stripeSubscriptionId,
          updatedAt: new Date(),
        })
        .where(eq(profiles.id, input.userId));
    },

    async downgradeByStripeRefs(input: DowngradeGuestInput) {
      const db = getDb();
      if (!db) {
        throw new Error("DATABASE_URL is not configured");
      }

      const conditions = [];
      if (input.stripeCustomerId) {
        conditions.push(eq(profiles.stripeCustomerId, input.stripeCustomerId));
      }
      if (input.stripeSubscriptionId) {
        conditions.push(eq(profiles.stripePaymentId, input.stripeSubscriptionId));
      }
      if (conditions.length === 0) {
        return [];
      }

      const rows = await db
        .select({ id: profiles.id })
        .from(profiles)
        .where(or(...conditions));

      const userIds = rows.map((r) => r.id);
      if (userIds.length === 0) {
        return [];
      }

      for (const id of userIds) {
        await db
          .update(profiles)
          .set({
            accountType: "guest",
            updatedAt: new Date(),
          })
          .where(eq(profiles.id, id));
      }

      return userIds;
    },
  };
}