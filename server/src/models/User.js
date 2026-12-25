import mongoose from "mongoose";
const schema = new mongoose.Schema({
  email: { type: String, unique: true, required: true, lowercase: true },
  passwordHash: String,
  name: String,
  role: { type: String, enum: ["user","admin","superadmin"], default: "user" },
  emailVerified: { type: Boolean, default: false },
  verifyToken: String,
  resetToken: String,
  resetExpires: Date,
  avatarUrl: String,
  suspended: { type: Boolean, default: false },
  lastLoginAt: Date
}, { timestamps: true });
export const User = mongoose.models.User || mongoose.model("User", schema);