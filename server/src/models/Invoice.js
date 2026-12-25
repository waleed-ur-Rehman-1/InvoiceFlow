import mongoose from "mongoose";

const schema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, index: true },
  invoiceNumber: { type: String, required: true },
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  paymentTerms: { type: String, default: "Net 14" },
  poNumber: String,
  status: {
    type: String,
    enum: ["draft","sent","viewed","partially_paid","paid","overdue","cancelled","void"],
    default: "draft"
  },
  currency: { type: String, default: "USD" },
  language: { type: String, default: "en" },
  template: { type: String, default: "zoho-standard" },
  themeColor: { type: String, default: "#008060" },
  fontColor: { type: String, default: "#111827" },
  labels: {
    billTo: { type: String, default: "Bill To" },
    shipTo: { type: String, default: "Ship To" },
    from: { type: String, default: "From" },
    invoice: { type: String, default: "INVOICE" }
  },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: "Client" },
  client: { name: String, email: String, address: String, taxId: String },
  shipTo: { name: String, address: String },
  business: {
    name: String, logoUrl: String, address: String, email: String,
    phone: String, website: String, taxId: String, signatureUrl: String,
    brandColor: String
  },
  lines: [{
    description: String,
    quantity: Number,
    unitPrice: Number,
    taxRate: { type: Number, default: null } // optional per-line tax
  }],
  discount: { type: Number, default: 0 },
  taxRate: { type: Number, default: 0 },
  taxLabel: { type: String, default: "Tax" },
  taxAfterDiscount: { type: Boolean, default: true },
  shipping: { type: Number, default: 0 },
  otherCharges: { type: Number, default: 0 },
  amountPaid: { type: Number, default: 0 },
  totals: {
    subtotal: Number, tax: Number, shipping: Number, total: Number, balanceDue: Number
  },
  notes: String,
  terms: String,
  paymentInstructions: String,
  bankDetails: String,
  paymentLink: String,
  publicToken: { type: String, unique: true, sparse: true }
}, { timestamps: true });

schema.index({ workspaceId: 1, status: 1, dueDate: 1 });
export const Invoice = mongoose.models.Invoice || mongoose.model("Invoice", schema);