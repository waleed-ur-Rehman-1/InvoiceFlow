import { Worker } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null,
  family: 4
});

new Worker("reminders", async (job) => {
  const { invoiceId, type, tone } = job.data;
  const invoice = await Invoice.findById(invoiceId);
  if (!invoice) return { skipped: "no-invoice" };
  if (["paid", "void", "cancelled"].includes(invoice.status)) {
    return { skipped: invoice.status };
  }
  if (!invoice.client?.email) return { skipped: "no-email" };

  const daysOverdue = Math.max(
    0,
    Math.floor((Date.now() - new Date(invoice.dueDate).getTime()) / 86400000)
  );

  const email = generateReminderEmail({
    clientName: invoice.client?.name,
    businessName: invoice.business?.name,
    invoiceNumber: invoice.invoiceNumber,
    outstandingAmount: invoice.totals?.balanceDue,
    dueDate: invoice.dueDate,
    daysOverdue,
    currency: invoice.currency,
    tone: tone || "professional"
  });

  const result = await sendEmail({ to: invoice.client.email, ...email });

  await ReminderLog.create({
    workspaceId: invoice.workspaceId,
    invoiceId: invoice._id,
    type: type || "scheduled",
    recipient: invoice.client.email,
    subject: email.subject,
    body: email.body,
    sentAt: new Date(),
    status: "sent",
    messageId: result.messageId
  });

  return { ok: true };
}, { connection });

console.log("BullMQ reminder worker listening on queue 'reminders'");