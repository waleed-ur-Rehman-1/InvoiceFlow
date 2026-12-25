import mongoose from "mongoose";

const schema = new mongoose.Schema({
  slug: { type: String, unique: true, required: true }, // privacy, terms, refund, cookies
  title: String,
  content: String, // markdown-ish
  updatedAt: Date
}, { timestamps: true });

export const Policy = mongoose.models.Policy || mongoose.model("Policy", schema);