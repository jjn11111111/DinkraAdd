export type EntitlementAccountType = "guest" | "member";

export type PromoteMemberInput = {
  userId: string;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string;
  membershipPurchasedAt: string;
};

export type DowngradeGuestInput = {
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
};

export type EntitlementStore = {
  promoteToMember(input: PromoteMemberInput): Promise<void>;
  downgradeByStripeRefs(input: DowngradeGuestInput): Promise<string[]>;
};