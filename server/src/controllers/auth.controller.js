import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { z } from "zod";
import { User } from "../models/User.js";
import { Workspace } from "../models/Workspace.js";
import { Subscription } from "../models/Subscription.js";

const sign = (user) => ({
  accessToken: jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.ACCESS_EXPIRES || "15m" }
  ),
  refreshToken: jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.REFRESH_EXPIRES || "30d" }
  )
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
  businessName: z.string().optional()
});

export const register = async (req, res) => {
  const { email, password, name, businessName } = req.body;
  if (await User.findOne({ email })) return res.status(409).json({ error: "Email in use" });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    email, passwordHash, name,
    emailVerified: false,
    lastLoginAt: new Date()
  });
  const ws = await Workspace.create({
    name: businessName || "My Business",
    ownerId: user._id,
    members: [{ userId: user._id, role: "owner" }]
  });
  await Subscription.create({ userId: user._id, plan: "free" });
  res.json({
    user: { id: user._id, email, name, role: user.role, workspaceId: ws._id },
    ...sign(user)
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || user.suspended) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  await User.findByIdAndUpdate(user._id, { lastLoginAt: new Date() });

  const ws = await Workspace.findOne({ ownerId: user._id })
          || await Workspace.findOne({ "members.userId": user._id });

  res.json({
    user: { id: user._id, email, name: user.name, role: user.role, workspaceId: ws?._id },
    ...sign(user)
  });
};

export const refresh = async (req, res) => {
  try {
    const payload = jwt.verify(req.body.refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ error: "Invalid" });
    res.json(sign(user));
  } catch {
    res.status(401).json({ error: "Invalid" });
  }
};

export const me = async (req, res) => {
  const user = await User.findById(req.user.id).lean();
  if (!user) return res.status(404).json({ error: "Not found" });
  const ws = await Workspace.findOne({ "members.userId": user._id }).lean();
  const sub = await Subscription.findOne({ userId: user._id }).lean();
  res.json({
    user: { id: user._id, email: user.email, name: user.name, role: user.role, workspaceId: ws?._id },
    workspace: ws,
    subscription: sub
  });
};

export const forgot = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (user) {
    user.resetToken = crypto.randomBytes(24).toString("hex");
    user.resetExpires = new Date(Date.now() + 3600_000);
    await user.save();
  }
  res.json({ ok: true });
};

export const reset = async (req, res) => {
  const user = await User.findOne({
    resetToken: req.body.token,
    resetExpires: { $gt: new Date() }
  });
  if (!user) return res.status(400).json({ error: "Invalid token" });
  user.passwordHash = await bcrypt.hash(req.body.password, 10);
  user.resetToken = undefined;
  user.resetExpires = undefined;
  await user.save();
  res.json({ ok: true });
};