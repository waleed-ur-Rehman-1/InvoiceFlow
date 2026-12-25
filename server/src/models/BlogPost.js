import mongoose from "mongoose";

const schema = new mongoose.Schema({
  slug: { type: String, unique: true, required: true },
  title: String,
  excerpt: String,
  content: String,
  cover: String,
  tags: [String],
  published: { type: Boolean, default: false },
  metaTitle: String,
  metaDescription: String
}, { timestamps: true });

export const BlogPost =
  mongoose.models.BlogPost || mongoose.model("BlogPost", schema);