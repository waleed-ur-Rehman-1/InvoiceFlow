import mongoose from "mongoose";

const schema = new mongoose.Schema({
  path: { type: String, unique: true, required: true },
  title: String,
  metaDescription: String,
  h1: String,
  content: String,
  jsonLd: String
}, { timestamps: true });

export const SeoPage =
  mongoose.models.SeoPage || mongoose.model("SeoPage", schema);