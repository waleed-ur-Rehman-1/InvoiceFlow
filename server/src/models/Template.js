import mongoose from "mongoose";
const schema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, index: true },
  name: String,
  category: String,
  tone: String,
  language: { type: String, default: "en" },
  content: String,
  isCustom: { type: Boolean, default: false }
}, { timestamps: true });
export const Template = mongoose.models.Template || mongoose.model("Template", schema);