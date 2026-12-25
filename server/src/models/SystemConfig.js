import mongoose from "mongoose";

const schema = new mongoose.Schema({
  pricing: {
    pro: {
      monthly: { type: Number, default: 19 },
      yearly:  { type: Number, default: 190 }
    },
    business: {
      monthly: { type: Number, default: 49 },
      yearly:  { type: Number, default: 490 }
    }
  },
  announcement: {
    text: String,
    active: { type: Boolean, default: false }
  }
}, { timestamps: true });

export const SystemConfig =
  mongoose.models.SystemConfig || mongoose.model("SystemConfig", schema);