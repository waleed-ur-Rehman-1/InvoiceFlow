import "dotenv/config";
import dns from "node:dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import { errorHandler } from "./middleware/error.js";

import authRoutes from "./routes/auth.routes.js";
import publicInvoiceRoutes from "./routes/publicInvoice.routes.js";
import invoiceRoutes from "./routes/invoice.routes.js";
import clientRoutes from "./routes/client.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import reminderRoutes from "./routes/reminder.routes.js";
import templateRoutes from "./routes/template.routes.js";
import trackerRoutes from "./routes/tracker.routes.js";
import reportRoutes from "./routes/report.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import subscriptionRoutes from "./routes/subscription.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import policyRoutes from "./routes/policy.routes.js";
import faqRoutes from "./routes/faq.routes.js";
import recurringRoutes from "./routes/recurring.routes.js";
import scanRoutes from "./routes/scan.routes.js";
import * as subscriptionController from "./controllers/subscription.controller.js";

const app = express();
app.use(helmet());
// Allow the exact APP_URL (trailing slash stripped) + localhost for dev
const allowedOrigins = [
  (process.env.APP_URL || "").replace(/\/$/, ""),
  "http://localhost:5173"
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (curl, Postman, server-to-server)
    if (!origin) return cb(null, true);
    if (allowedOrigins.includes(origin.replace(/\/$/, ""))) return cb(null, true);
    cb(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true
}));
app.use(morgan("tiny"));

// Stripe webhook needs raw body BEFORE express.json()
app.post(
  "/api/subscriptions/webhook",
  express.raw({ type: "application/json" }),
  (req, res) => subscriptionController.webhook(req, res)
);

app.use(express.json({ limit: "2mb" }));
app.use(rateLimit({ windowMs: 60_000, max: 200 }));

app.get("/api/health", (_, res) => res.json({ ok: true }));

app.use("/api/scan-invoice", scanRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/public/invoices", publicInvoiceRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/tracker", trackerRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/policies", policyRoutes);
app.use("/api/faqs", faqRoutes);
app.use("/api/recurring", recurringRoutes);

app.use(errorHandler);

// ✅ Connect to MongoDB FIRST, then start listening
const PORT = process.env.PORT || 4000;
await connectDB();
app.listen(PORT, "0.0.0.0", () => console.log(`API on http://localhost:${PORT}`));