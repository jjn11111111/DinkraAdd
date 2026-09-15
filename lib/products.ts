import { KAIRIS_ONE_LINER, MEMBER_PROMISE } from "@/lib/site-brand";

export interface Product {
  id: string;
  name: string;
  description: string;
  priceInCents: number;
  features: string[];
}

export const PRODUCTS: Product[] = [
  {
    id: "monthly-membership",
    name: "Monthly Membership",
    description: MEMBER_PROMISE,
    priceInCents: 222,
    features: [
      "All spreads + reading journal",
      "KaiRis Collaborator (this deck's guidebook, not generic AI)",
      "Spin Cycle strategy",
      "Custom spreads",
      "Cancel anytime",
    ],
  },
];

export type PremiumFeature =
  | "extended_spreads"
  | "ai_oracle"
  | "reading_journal"
  | "custom_spreads"
  | "spin_cycle"
  | "astro_integration"
  | "synastry"
  | "unlimited_daily";

export const GUEST_FEATURES: PremiumFeature[] = [];

export const MEMBER_FEATURES: PremiumFeature[] = [
  "extended_spreads",
  "ai_oracle",
  "reading_journal",
  "custom_spreads",
  "spin_cycle",
  "astro_integration",
  "unlimited_daily",
];

export const GUEST_YEARLY_READINGS = 7;
export const MEMBER_DAILY_READINGS = 1;

export const DATA_PLEDGE = `
ADINKRAROTA DATA PROTECTION PLEDGE

Your information is protected. We pledge:

1. Your personal data will NEVER be sold, traded, or shared with third parties.

2. Your birth information and readings are encrypted and protected with 
   industry-leading security measures.

3. We will NEVER share your data except:
   - When you explicitly request it
   - When required by law (and we will notify you unless legally prohibited)

4. You may request complete deletion of your data at any time.

5. We do not use your data for advertising or profiling.

6. Your readings belong to you - they are private records of your journey.

This is not merely policy. This is our covenant with you.
`;

/** Shown on pricing / checkout as differentiator footnote. */
export const MEMBER_AI_FOOTNOTE = KAIRIS_ONE_LINER;
