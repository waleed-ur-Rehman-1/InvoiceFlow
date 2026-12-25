import mongoose from "mongoose";

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, unique: true, required: true, index: true },
  plan: { type: String, enum: ["free", "pro", "business"], default: "free" },
  status: { type: String, enum: ["active", "past_due", "canceled", "incomplete", "trialing"], default: "active" },
  stripeCustomerId: String,
  stripeSubscriptionId: { type: String, index: true, sparse: true },
  stripePriceId: String,
  currentPeriodEnd: Date,
  cancelAtPeriodEnd: { type: Boolean, default: false },
  extraSeats: { type: Number, default: 0 }
}, { timestamps: true });

export const Subscription =
  mongoose.models.Subscription || mongoose.model("Subscription", schema);