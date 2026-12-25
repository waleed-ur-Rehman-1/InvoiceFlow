import { getEntitlements } from "../services/entitlements.js";
import { Subscription } from "../models/Subscription.js";
import { Client } from "../models/Client.js";
import { Invoice } from "../models/Invoice.js";

async function planFor(userId) {
  const sub = await Subscription.findOne({ userId }).lean();
  return sub?.plan || "free";
}

function upgradeResponse(res, feature, plan) {
  return res.status(402).json({
    error: "Upgrade required",
    feature,
    plan,
    upgradeUrl: "/pricing"
  });
}

export const enforceClientLimit = async (req, res, next) => {
  const plan = await planFor(req.user.id);
  const limit = getEntitlements(plan).savedClients;
  if (limit === Infinity) return next();
  const count = await Client.countDocuments({ workspaceId: req.workspace._id });
  if (count >= limit) return upgradeResponse(res, "savedClients", plan);
  next();
};

export const enforceMonthlyInvoiceLimit = async (req, res, next) => {
  const plan = await planFor(req.user.id);
  const limit = getEntitlements(plan).savedInvoicesPerMonth;
  if (limit === Infinity) return next();
  const start = new Date();
  start.setDate(1); start.setHours(0, 0, 0, 0);
  const count = await Invoice.countDocuments({
    workspaceId: req.workspace._id,
    createdAt: { $gte: start }
  });
  if (count >= limit) return upgradeResponse(res, "savedInvoicesPerMonth", plan);
  next();
};

export const requirePro = (feature) => async (req, res, next) => {
  const plan = await planFor(req.user.id);
  const ent = getEntitlements(plan);
  if (!ent[feature]) return upgradeResponse(res, feature, plan);
  next();
};