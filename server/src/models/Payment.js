import mongoose from "mongoose";
const schema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, index: true },
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice", index: true },
  amount: { type: Number, required: true },
  method: { type: String, enum: ["bank","cash","card","paypal","stripe","other"], default: "bank" },
  reference: String,
  notes: String,
  paidAt: { type: Date, default: Date.now },
  refunded: { type: Boolean, default: false }
}, { timestamps: true });
export const Payment = mongoose.models.Payment || mongoose.model("Payment", schema);