import mongoose from "mongoose";

const schema = new mongoose.Schema({
  name: { type: String, required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  members: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    role: { type: String, enum: ["owner","member"], default: "member" }
  }],
  business: {
    name: String, logoUrl: String, address: String, email: String, phone: String,
    website: String, taxId: String, defaultCurrency: { type: String, default: "USD" },
    defaultTaxRate: { type: Number, default: 0 },
    invoiceNumberFormat: { type: String, default: "INV-{YYYY}-{####}" },
    paymentTermsDays: { type: Number, default: 14 },
    invoiceFooter: String, emailSignature: String,
    brandColor: { type: String, default: "#2563eb" },
    reminderSchedule: [{
      daysOffset: Number,             // -5 = 5 days before due, +7 = 7 days after
      tone: { type: String, default: "professional" },
      enabled: { type: Boolean, default: true }
    }]
  }
}, { timestamps: true });

export const Workspace =
  mongoose.models.Workspace || mongoose.model("Workspace", schema);