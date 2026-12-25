import Stripe from "stripe";
import { Subscription } from "../models/Subscription.js";
import { User } from "../models/User.js";
import { PLANS } from "../services/entitlements.js";

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

const PRICE_MAP = {
  pro: {
    monthly: process.env.STRIPE_PRICE_PRO_MONTHLY,
    yearly: process.env.STRIPE_PRICE_PRO_YEARLY
  },
  business: {
    monthly: process.env.STRIPE_PRICE_BUSINESS_MONTHLY,
    yearly: process.env.STRIPE_PRICE_BUSINESS_YEARLY
  }
};

const PRICE_TO_PLAN = {};
for (const [plan, cycles] of Object.entries(PRICE_MAP)) {
  for (const priceId of Object.values(cycles)) {
    if (priceId) PRICE_TO_PLAN[priceId] = plan;
  }
}

export const plans = async (_req, res) => {
  res.json({
    plans: PLANS,
    pricing: {
      free: { monthly: 0, yearly: 0 },
      pro: { monthly: 19, yearly: 190 },
      business: { monthly: 49, yearly: 490 }
    },
    currency: "USD"
  });
};

export const get = async (req, res) => {
  const sub = await Subscription.findOne({ userId: req.user.id }).lean();
  res.json(sub || { plan: "free", status: "active" });
};

export const checkout = async (req, res) => {
  if (!stripe) {
    return res.status(503).json({
      error: "Stripe not configured",
      hint: "Add STRIPE_SECRET_KEY to server/.env (get it from dashboard.stripe.com/apikeys)."
    });
  }

  const { plan = "pro", cycle = "monthly" } = req.body;
  if (!["pro", "business"].includes(plan)) {
    return res.status(400).json({ error: "Invalid plan" });
  }
  if (!["monthly", "yearly"].includes(cycle)) {
    return res.status(400).json({ error: "Invalid cycle" });
  }

  const priceId = PRICE_MAP[plan][cycle];
  if (!priceId) {
    return res.status(400).json({
      error: `Price ID missing for ${plan} ${cycle}`,
      hint: `Set STRIPE_PRICE_${plan.toUpperCase()}_${cycle.toUpperCase()} in server/.env. Get the price ID from dashboard.stripe.com/products.`
    });
  }

  try {
    const user = await User.findById(req.user.id).lean();
    if (!user) return res.status(404).json({ error: "User not found" });

    let sub = await Subscription.findOne({ userId: req.user.id });

    let customerId = sub?.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name || undefined,
        metadata: { userId: String(user._id) }
      });
      customerId = customer.id;
      await Subscription.findOneAndUpdate(
        { userId: user._id },
        { stripeCustomerId: customerId },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.APP_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.APP_URL}/pricing`,
      allow_promotion_codes: true,
      metadata: { userId: String(user._id), plan, cycle },
      subscription_data: {
        metadata: { userId: String(user._id), plan, cycle }
      }
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error("[stripe:checkout]", err.message);

    const msg = err.message || "Stripe error";
    if (msg.includes("Invalid API Key")) {
      return res.status(500).json({
        error: "Stripe API key is invalid",
        hint: "Your STRIPE_SECRET_KEY in server/.env is a placeholder or wrong. Copy the real key from dashboard.stripe.com/apikeys (Test mode)."
      });
    }
    if (msg.includes("No such price")) {
      return res.status(500).json({
        error: "Stripe price ID not found",
        hint: "Your STRIPE_PRICE_* env vars point to non-existent prices. Create products at dashboard.stripe.com/products and paste the real price_... IDs into server/.env."
      });
    }
    return res.status(500).json({ error: "Stripe checkout failed", detail: msg });
  }
};

export const portal = async (req, res) => {
  if (!stripe) return res.status(503).json({ error: "Stripe not configured" });
  const sub = await Subscription.findOne({ userId: req.user.id });
  if (!sub?.stripeCustomerId) return res.status(400).json({ error: "No billing account" });

  const session = await stripe.billingPortal.sessions.create({
    customer: sub.stripeCustomerId,
    return_url: process.env.STRIPE_PORTAL_RETURN_URL || `${process.env.APP_URL}/pricing`
  });
  res.json({ url: session.url });
};

export const verifySession = async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!stripe) return res.status(503).json({ error: "Stripe not configured" });
  const { sessionId } = req.query;
  if (!sessionId) return res.status(400).json({ error: "sessionId required" });
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const paid = session.payment_status === "paid" || session.status === "complete";
    res.json({
      paid,
      plan: session.metadata?.plan || "pro",
      cycle: session.metadata?.cycle || "monthly",
      customerEmail: session.customer_details?.email
    });
  } catch {
    res.status(400).json({ error: "Invalid session" });
  }
};

export const webhook = async (req, res) => {
  if (!stripe) return res.status(503).end();
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      req.headers["stripe-signature"],
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("Webhook signature failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  const upsertFromStripe = async (stripeSub) => {
    const customerId = typeof stripeSub.customer === "string"
      ? stripeSub.customer : stripeSub.customer.id;
    let userId = stripeSub.metadata?.userId;
    if (!userId) {
      const sub = await Subscription.findOne({ stripeCustomerId: customerId });
      userId = sub?.userId;
    }
    if (!userId) return;

    const priceId = stripeSub.items?.data?.[0]?.price?.id;
    const planFromPrice = PRICE_TO_PLAN[priceId] || "pro";
    const active = ["active", "trialing"].includes(stripeSub.status);

    await Subscription.findOneAndUpdate(
      { userId },
      {
        plan: active ? planFromPrice : "free",
        status: stripeSub.status,
        stripeCustomerId: customerId,
        stripeSubscriptionId: stripeSub.id,
        stripePriceId: priceId,
        currentPeriodEnd: stripeSub.current_period_end
          ? new Date(stripeSub.current_period_end * 1000) : undefined,
        cancelAtPeriodEnd: !!stripeSub.cancel_at_period_end
      },
      { upsert: true }
    );
  };

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        if (session.mode === "subscription" && session.subscription) {
          const stripeSub = await stripe.subscriptions.retrieve(session.subscription);
          await upsertFromStripe(stripeSub);
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.trial_will_end":
        await upsertFromStripe(event.data.object);
        break;
      case "customer.subscription.deleted": {
        const s = event.data.object;
        const customerId = typeof s.customer === "string" ? s.customer : s.customer.id;
        await Subscription.findOneAndUpdate(
          { stripeCustomerId: customerId },
          { plan: "free", status: "canceled", stripeSubscriptionId: null, stripePriceId: null }
        );
        break;
      }
      case "invoice.payment_failed": {
        const inv = event.data.object;
        const customerId = typeof inv.customer === "string" ? inv.customer : inv.customer.id;
        await Subscription.findOneAndUpdate(
          { stripeCustomerId: customerId },
          { status: "past_due" }
        );
        break;
      }
    }
  } catch (err) {
    console.error("Webhook processing failed:", err);
    return res.status(500).end();
  }
  res.json({ received: true });
};