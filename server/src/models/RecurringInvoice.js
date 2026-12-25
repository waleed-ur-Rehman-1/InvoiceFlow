import mongoose from "mongoose";

const schema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, index: true, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  name: String,
  client: { name: String, email: String, address: String },
  business: { name: String, logoUrl: String, address: String, email: String, phone: String },
  lines: [{ description: String, quantity: Number, unitPrice: Number }],
  discount: { type: Number, default: 0 },
  taxRate: { type: Number, default: 0 },
  otherCharges: { type: Number, default: 0 },
  currency: { type: String, default: "USD" },
  paymentTermsDays: { type: Number, default: 14 },
  notes: String, terms: String, paymentInstructions: String,
  frequency: { type: String, enum: ["daily","weekly","monthly","quarterly","yearly"], default: "monthly" },
  interval: { type: Number, default: 1 },
  nextRunAt: { type: Date, required: true },
  endDate: Date,
  active: { type: Boolean, default: true },
  invoicesGenerated: { type: Number, default: 0 }
}, { timestamps: true });

schema.index({ active: 1, nextRunAt: 1 });
export const RecurringInvoice =
  mongoose.models.RecurringInvoice || mongoose.model("RecurringInvoice", schema);