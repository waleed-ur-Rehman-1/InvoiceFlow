import "dotenv/config";
import { connectDB } from "../config/db.js";
import { RecurringInvoice } from "../models/RecurringInvoice.js";
import { Invoice } from "../models/Invoice.js";
import { calculateInvoice } from "../services/invoiceCalc.js";
import { computeNextRun } from "../controllers/recurring.controller.js";

await connectDB();

async function runOnce() {
  const now = new Date();
  const due = await RecurringInvoice.find({ active: true, nextRunAt: { $lte: now } });
  console.log("[recurring-worker] processing", due.length, "due");

  for (const rec of due) {
    try {
      const totals = calculateInvoice(rec.toObject());
      const dueDate = new Date(now.getTime() + (rec.paymentTermsDays || 14) * 86400000);

      await Invoice.create({
        workspaceId: rec.workspaceId,
        userId: rec.userId,
        invoiceNumber: `INV-${Date.now()}`,
        issueDate: now,
        dueDate,
        status: "sent",
        currency: rec.currency,
        client: rec.client,
        business: rec.business,
        lines: rec.lines,
        discount: rec.discount,
        taxRate: rec.taxRate,
        otherCharges: rec.otherCharges,
        totals,
        notes: rec.notes,
        terms: rec.terms,
        paymentInstructions: rec.paymentInstructions
      });

      rec.nextRunAt = computeNextRun(rec.nextRunAt, rec.frequency, rec.interval);
      if (rec.endDate && rec.nextRunAt > rec.endDate) rec.active = false;
      rec.invoicesGenerated = (rec.invoicesGenerated || 0) + 1;
      await rec.save();
      console.log("[recurring-worker] generated for", rec._id);
    } catch (err) {
      console.error("[recurring-worker] failed", rec._id, err.message);
    }
  }
}

await runOnce();
setInterval(runOnce, 60 * 60 * 1000); // hourly
console.log("Recurring worker running (poll hourly)");