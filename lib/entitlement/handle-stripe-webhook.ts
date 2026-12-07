import type Stripe from "stripe";
import type { EntitlementStore } from "@/lib/entitlement/types";

export function stripeExpandableId(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null && "id" in value) {
    const id = (value as { id: unknown }).id;
    return typeof id === "string" ? id : null;
  }
  return null;
}

export function invoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
  return stripeExpandableId(
    (invoice as Stripe.Invoice & { subscription?: unknown }).subscription,
  );
}

export function invoiceCustomerId(invoice: Stripe.Invoice): string | null {
  return stripeExpandableId(
    (invoice as Stripe.Invoice & { customer?: unknown }).customer,
  );
}

export type WebhookHandleResult = {
  promotedUserIds: string[];
  downgradedUserIds: string[];
  logs: string[];
};

export async function handleStripeWebhookEvent(
  event: Stripe.Event,
  store: EntitlementStore,
): Promise<WebhookHandleResult> {
  const result: WebhookHandleResult = {
    promotedUserIds: [],
    downgradedUserIds: [],
    logs: [],
  };

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.userId;
    const subscriptionId = stripeExpandableId(session.subscription);

    const paid =
      session.payment_status === "paid" ||
      session.payment_status === "no_payment_required";
    const subscriptionCheckoutOk =
      session.mode === "subscription" &&
      !!subscriptionId &&
      session.status === "complete";

    if (
      userId &&
      subscriptionId &&
      session.status === "complete" &&
      (paid || subscriptionCheckoutOk)
    ) {
      const customerId = stripeExpandableId(session.customer);

      await store.promoteToMember({
        userId,
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        membershipPurchasedAt: new Date().toISOString(),
      });

      result.promotedUserIds.push(userId);
      result.logs.push(`User ${userId} subscribed to membership`);
    }
  }

  if (event.type === "invoice.payment_succeeded") {
    const invoice = event.data.object as Stripe.Invoice;
    const subscriptionId = invoiceSubscriptionId(invoice);
    if (subscriptionId && invoice.status === "paid") {
      result.logs.push(`Subscription ${subscriptionId} renewed successfully`);
    }
  }

  if (
    event.type === "customer.subscription.deleted" ||
    event.type === "invoice.payment_failed"
  ) {
    let subscriptionId: string | null = null;
    let customerId: string | null = null;

    if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;
      subscriptionId = subscription.id;
      customerId = stripeExpandableId(subscription.customer);
    } else {
      const invoice = event.data.object as Stripe.Invoice;
      subscriptionId = invoiceSubscriptionId(invoice);
      customerId = invoiceCustomerId(invoice);
    }

    if (subscriptionId || customerId) {
      const userIds = await store.downgradeByStripeRefs({
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
      });
      result.downgradedUserIds.push(...userIds);
      if (userIds.length > 0) {
        result.logs.push(
          `Users downgraded to guest due to subscription ${subscriptionId ?? customerId} cancellation/failure`,
        );
      }
    }
  }

  return result;
}