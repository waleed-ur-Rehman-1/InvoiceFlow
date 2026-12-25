import mongoose from "mongoose";
const schema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, index: true },
  invoiceId: mongoose.Schema.Types.ObjectId,
  rules: [{ type: String, offsetDays: Number, tone: String, enabled: { type: Boolean, default: true } }],
  paused: { type: Boolean, default: false },
  cancelled: { type: Boolean, default: false }
}, { timestamps: true });
export const AutomationSchedule = mongoose.models.AutomationSchedule || mongoose.model("AutomationSchedule", schema);