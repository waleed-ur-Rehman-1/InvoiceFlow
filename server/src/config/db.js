import mongoose from "mongoose";

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌ MONGODB_URI is not set in server/.env");
    process.exit(1);
  }

  console.log("🔌 Connecting to:", uri.replace(/\/\/([^:]+):([^@]+)@/, "//$1:****@"));

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      autoSelectFamily: false   // ← fixes Node.js driver on Windows
    });
    console.log("✅ MongoDB connected →", mongoose.connection.host, "| db:", mongoose.connection.name);
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  }
};