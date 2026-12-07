import { NextResponse } from "next/server";
import { getEntitlementStore } from "@/lib/entitlement/get-store";
import { handleStripeWebhookEvent } from "@/lib/entitlement/handle-stripe-webhook";
import { stripe, isStripeConfigured } from "@/lib/stripe";
import Stripe from "stripe";

export async function POST(request: Request) {
  if (!isStripeConfigured() || !stripe) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }

  const store = getEntitlementStore();
  if (!store) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }

  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  const isProd =
    process.env.VERCEL_ENV === "production" ||
    process.env.NODE_ENV === "production";

  try {
    if (!webhookSecret) {
      if (isProd) {
        console.error("STRIPE_WEBHOOK_SECRET is required in production");
        return NextResponse.json(
          { error: "Server misconfigured" },
          { status: 500 },
        );
      }
      console.warn(
        "STRIPE_WEBHOOK_SECRET not set - skipping signature verification (dev only)",
      );
      event = JSON.parse(body) as Stripe.Event;
    } else {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    }
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    const result = await handleStripeWebhookEvent(event, store);
    for (const line of result.logs) {
      console.log(line);
    }
  } catch (err) {
    console.error("Webhook handler error:", err);
  }

  return NextResponse.json({ received: true });
}