import mongoose from "mongoose";

const schema = new mongoose.Schema({
  question: String,
  answer: String,
  order: Number,
  page: String
}, { timestamps: true });

export const FAQ = mongoose.models.FAQ || mongoose.model("FAQ", schema);