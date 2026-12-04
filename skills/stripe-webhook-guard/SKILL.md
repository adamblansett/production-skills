---
name: stripe-webhook-guard
description: >-
  Audit and harden Stripe Checkout, Billing, and Connect webhook integrations.
  Enforces raw-body HMAC signature verification, durable event-ID idempotency,
  out-of-order subscription handling, and server-side price/entitlement checks.
---

# Stripe Webhook & Billing Guard

AI-generated apps routinely mark users "Pro" inside a `/success?session_id=...` client redirect or mutate subscriptions without verifying HMAC signatures or deduplicating webhook retries. Enforce every control below when building or reviewing Stripe code.

## 1. Non-Negotiable Rules

1. **Always verify signatures against the exact raw request bytes (`req.text()` / `express.raw()`), NEVER parsed JSON (`await req.json()`):**
   - `stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET)`
   - Always check `if (!signature || !webhookSecret)` and return HTTP `400` on invalid signatures.
2. **Enforce durable idempotency using `event.id` (`evt_...`) inside a database transaction or unique constraint:**
   - Stripe delivers at-least-once and retries on `5xx` or timeouts.
   - Insert `event.id` into a `stripe_events` table with `PRIMARY KEY (event_id)` (`ON CONFLICT DO NOTHING` / unique violation check) BEFORE mutating subscriptions or credits.
3. **Never grant paid access solely on `success_url` redirect navigation:**
   - Redirect URLs can be bookmarked, aborted before load, or hit twice. Use webhooks as the system of record (or verify `stripe.checkout.sessions.retrieve(sessionId)` server-side keyed idempotently to `payment_intent` / `subscription`).
4. **Never trust client-supplied prices, plan amounts, or `customer_id` overrides from browser payloads:**
   - Map plan tiers to server-side `STRIPE_PRICE_ID_*` allowlists and resolve `customer` from the authenticated server session.
5. **Handle out-of-order subscription events and explicit timeouts:**
   - Persist `event.created` (or compare Stripe `subscription.status` transitions cleanly) so delayed `customer.subscription.updated` events cannot overwrite newer cancellations.

## 2. Reference Next.js App Router Handler

```ts
import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) {
    return NextResponse.json({ error: "Missing signature configuration" }, { status: 400 });
  }

  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, secret);
  } catch {
    return NextResponse.json({ error: "Invalid Stripe signature" }, { status: 400 });
  }

  // Record event.id atomically (unique PK on stripe_events.id) before mutating entitlements
  const inserted = await recordWebhookEventOnce(event.id, event.type);
  if (!inserted) {
    return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
  }

  // Handle checkout.session.completed, invoice.paid, customer.subscription.updated/deleted
  await applyBillingTransition(event);
  return NextResponse.json({ received: true }, { status: 200 });
}
```

## 3. Verification Checklist

- [ ] Webhook handler calls `stripe.webhooks.constructEvent` with raw body (`req.text()` / `express.raw`).
- [ ] `stripe_events` idempotency store rejects duplicate `event.id` deliveries safely.
- [ ] Redirect `/success` route does NOT mutate paid entitlements without server-verified settlement.
- [ ] Replaying the same webhook event twice via `stripe trigger` or `stripe events resend` leaves database state identical.

Scan existing repositories automatically with `npx github:adamblansett/vibe-audit`.
