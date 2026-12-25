import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import { User } from "./models/User.js";
import { Workspace } from "./models/Workspace.js";
import { Subscription } from "./models/Subscription.js";

await connectDB();

const email = process.argv[2] || process.env.ADMIN_EMAIL || "admin@invoiceflow.app";
const password = process.argv[3] || process.env.ADMIN_PASSWORD || "Admin123!";
const name = process.argv[4] || "Platform Admin";

const existing = await User.findOne({ email });
if (existing) {
  existing.role = "admin";
  existing.suspended = false;
  existing.passwordHash = await bcrypt.hash(password, 10);
  await existing.save();
  console.log(`✓ Promoted existing user to admin: ${email}`);
  console.log(`  Password reset to: ${password}`);
  process.exit(0);
}

const passwordHash = await bcrypt.hash(password, 10);
const user = await User.create({
  email,
  passwordHash,
  name,
  role: "admin",
  emailVerified: true,
  lastLoginAt: new Date()
});

const ws = await Workspace.create({
  name: "InvoiceFlow Admin",
  ownerId: user._id,
  members: [{ userId: user._id, role: "owner" }]
});

await Subscription.create({
  userId: user._id,
  plan: "business",
  status: "active"
});

console.log("✓ Admin account created");
console.log(`  Email:    ${email}`);
console.log(`  Password: ${password}`);
console.log(`  Role:     admin`);
console.log(`  Plan:     business (unlimited, no limits)`);
console.log(`  Workspace: ${ws._id}`);
process.exit(0);