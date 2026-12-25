import { User } from "../models/User.js";
import { Invoice } from "../models/Invoice.js";
import { Client } from "../models/Client.js";
import { Payment } from "../models/Payment.js";
import { Subscription } from "../models/Subscription.js";
import { ReminderLog } from "../models/ReminderLog.js";
import { BlogPost } from "../models/BlogPost.js";
import { FAQ } from "../models/FAQ.js";
import { SeoPage } from "../models/SeoPage.js";
import { Policy } from "../models/Policy.js";
import { SystemConfig } from "../models/SystemConfig.js";

const daysAgo = (n) => new Date(Date.now() - n * 86400000);

// ---------- OVERVIEW ----------
export const overview = async (req, res) => {
  const start30 = daysAgo(30);
  const [
    totalUsers, activeUsers, newUsers30d,
    totalInvoices, invoices30d,
    totalClients, totalPayments,
    payments30d, emailsSent30d, emailsFailed30d,
    planCounts, recentUsers, recentFailed
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ lastLoginAt: { $gte: start30 } }),
    User.countDocuments({ createdAt: { $gte: start30 } }),
    Invoice.countDocuments(),
    Invoice.countDocuments({ createdAt: { $gte: start30 } }),
    Client.countDocuments(),
    Payment.countDocuments(),
    Payment.aggregate([
      { $match: { paidAt: { $gte: start30 } } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]),
    ReminderLog.countDocuments({ sentAt: { $gte: start30 }, status: "sent" }),
    ReminderLog.countDocuments({ sentAt: { $gte: start30 }, status: "failed" }),
    Subscription.aggregate([{ $group: { _id: "$plan", count: { $sum: 1 } } }]),
    User.find().sort({ createdAt: -1 }).limit(10)
      .select("email name role createdAt lastLoginAt").lean(),
    ReminderLog.find({ status: "failed" }).sort({ createdAt: -1 }).limit(10).lean()
  ]);

  const planMap = { free: 0, pro: 0, business: 0 };
  planCounts.forEach(p => { planMap[p._id] = p.count; });

  const mrr = planMap.pro * 19 + planMap.business * 49;
  const revenue30d = payments30d[0]?.total || 0;

  res.json({
    users: { total: totalUsers, active30d: activeUsers, new30d: newUsers30d },
    subscriptions: planMap,
    revenue: { mrr, last30d: Math.round(revenue30d * 100) / 100 },
    invoices: { total: totalInvoices, last30d: invoices30d },
    clients: { total: totalClients },
    payments: { total: totalPayments },
    emails: { sent30d: emailsSent30d, failed30d: emailsFailed30d },
    recentUsers,
    recentFailed
  });
};

// ---------- USERS ----------
export const users = async (req, res) => {
  const { search = "", page = 1, limit = 50 } = req.query;
  const query = {};
  if (search) {
    query.$or = [
      { email: new RegExp(search, "i") },
      { name: new RegExp(search, "i") }
    ];
  }
  const skip = (Number(page) - 1) * Number(limit);
  const [list, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit))
      .select("-passwordHash").lean(),
    User.countDocuments(query)
  ]);
  const userIds = list.map(u => u._id);
  const subs = await Subscription.find({ userId: { $in: userIds } }).lean();
  const subMap = {};
  subs.forEach(s => { subMap[String(s.userId)] = s; });
  const enriched = list.map(u => ({
    ...u,
    subscription: subMap[String(u._id)] || { plan: "free" }
  }));
  res.json({ users: enriched, total, page: Number(page), limit: Number(limit) });
};

export const userSuspend = async (req, res) => {
  const u = await User.findByIdAndUpdate(
    req.params.id,
    { suspended: !!req.body.suspended },
    { new: true }
  ).select("-passwordHash");
  res.json(u);
};

export const userRole = async (req, res) => {
  const { role } = req.body;
  if (!["user", "admin", "superadmin"].includes(role)) {
    return res.status(400).json({ error: "Invalid role" });
  }
  const u = await User.findByIdAndUpdate(
    req.params.id, { role }, { new: true }
  ).select("-passwordHash");
  res.json(u);
};

// ---------- SUBSCRIPTIONS ----------
export const subscriptions = async (req, res) => {
  const subs = await Subscription.find().sort({ createdAt: -1 }).lean();
  const userIds = subs.map(s => s.userId);
  const users = await User.find({ _id: { $in: userIds } })
    .select("email name").lean();
  const userMap = {};
  users.forEach(u => { userMap[String(u._id)] = u; });
  res.json(subs.map(s => ({
    ...s,
    user: userMap[String(s.userId)] || null
  })));
};

export const subscriptionUpdate = async (req, res) => {
  const { plan } = req.body;
  if (!["free", "pro", "business"].includes(plan)) {
    return res.status(400).json({ error: "Invalid plan" });
  }
  const sub = await Subscription.findOneAndUpdate(
    { userId: req.params.userId },
    { plan },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  res.json(sub);
};

// ---------- BLOG ----------
export const blogList = async (_req, res) =>
  res.json(await BlogPost.find().sort({ createdAt: -1 }).lean());

export const blogCreate = async (req, res) => {
  const { slug, title } = req.body;
  if (!slug || !title) return res.status(400).json({ error: "slug and title required" });
  res.json(await BlogPost.create(req.body));
};

export const blogUpdate = async (req, res) =>
  res.json(await BlogPost.findByIdAndUpdate(req.params.id, req.body, { new: true }));

export const blogDelete = async (req, res) => {
  await BlogPost.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
};

// ---------- FAQ ----------
export const faqList = async (_req, res) =>
  res.json(await FAQ.find().sort({ order: 1 }).lean());

export const faqCreate = async (req, res) =>
  res.json(await FAQ.create(req.body));

export const faqUpdate = async (req, res) =>
  res.json(await FAQ.findByIdAndUpdate(req.params.id, req.body, { new: true }));

export const faqDelete = async (req, res) => {
  await FAQ.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
};

// ---------- SEO ----------
export const seoList = async (_req, res) =>
  res.json(await SeoPage.find().lean());

export const seoCreate = async (req, res) =>
  res.json(await SeoPage.create(req.body));

export const seoUpdate = async (req, res) =>
  res.json(await SeoPage.findByIdAndUpdate(req.params.id, req.body, { new: true }));

export const seoDelete = async (req, res) => {
  await SeoPage.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
};

// ---------- POLICIES ----------
export const policiesList = async (_req, res) =>
  res.json(await Policy.find().lean());

export const policyUpdate = async (req, res) => {
  const { slug } = req.params;
  const { title, content } = req.body;
  const doc = await Policy.findOneAndUpdate(
    { slug }, { slug, title, content }, { upsert: true, new: true }
  );
  res.json(doc);
};

// ---------- CONFIG ----------
export const getConfig = async (_req, res) => {
  let cfg = await SystemConfig.findOne();
  if (!cfg) cfg = await SystemConfig.create({});
  res.json(cfg);
};

export const updateConfig = async (req, res) => {
  let cfg = await SystemConfig.findOne();
  if (!cfg) cfg = await SystemConfig.create({});
  Object.assign(cfg, req.body);
  await cfg.save();
  res.json(cfg);
};

// ---------- JOBS ----------
export const failedJobs = async (_req, res) =>
  res.json(await ReminderLog.find({ status: "failed" })
    .sort({ createdAt: -1 }).limit(100).lean());