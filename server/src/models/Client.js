import mongoose from "mongoose";

const schema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, index: true, required: true },
  name: { type: String, required: true },
  email: String, phone: String,
  company: String, address: String, taxId: String,
  currency: { type: String, default: "USD" },
  language: { type: String, default: "en" },
  defaultTemplate: { type: String, default: "zoho-standard" },
  notes: String
}, { timestamps: true });

export const Client = mongoose.models.Client || mongoose.model("Client", schema);