import mongoose from "mongoose";
const schema = new mongoose.Schema({
  workspaceId: mongoose.Schema.Types.ObjectId,
  invoiceId: mongoose.Schema.Types.ObjectId,
  type: String,
  recipient: String,
  subject: String,
  body: String,
  sentAt: Date,
  status: { type: String, enum: ["sent","failed","scheduled"], default: "sent" }
}, { timestamps: true });
export const ReminderLog = mongoose.models.ReminderLog || mongoose.model("ReminderLog", schema);