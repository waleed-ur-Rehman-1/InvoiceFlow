import { generateReminderEmail } from "../services/emailGen.js";
import { ReminderLog } from "../models/ReminderLog.js";
import { sendEmail } from "../services/mailer.js";
import { reminderQueue } from "../jobs/queue.js";

export const generate = async (req, res) => {
  res.json(generateReminderEmail(req.body));
};

export const send = async (req, res) => {
  try {
    const result = await sendEmail({
      to: req.body.to,
      subject: req.body.subject,
      body: req.body.body
    });
    const accepted = result.accepted?.length > 0 && result.rejected?.length === 0;
    await ReminderLog.create({
      workspaceId: req.workspace?._id,
      invoiceId: req.body.invoiceId,
      type: req.body.type || "manual",
      recipient: req.body.to,
      subject: req.body.subject,
      body: req.body.body,
      sentAt: new Date(),
      status: accepted ? "sent" : "failed",
      messageId: result.messageId,
      error: accepted ? null : "Recipient rejected"
    });
    res.json({ ok: true, messageId: result.messageId, accepted });
  } catch (err) {
    await ReminderLog.create({
      workspaceId: req.workspace?._id,
      invoiceId: req.body.invoiceId,
      type: req.body.type || "manual",
      recipient: req.body.to,
      subject: req.body.subject,
      body: req.body.body,
      sentAt: new Date(),
      status: "failed",
      error: err.message
    });
    res.status(500).json({ error: err.message });
  }
};

export const schedule = async (req, res) => {
  const { invoiceId, type, runAt, tone } = req.body;
  await reminderQueue.add("reminder", { invoiceId, type, tone },
    { delay: new Date(runAt).getTime() - Date.now(),
      jobId: `rem-${invoiceId}-${type}-${new Date(runAt).getTime()}` });
  res.json({ ok: true });
};

export const logs = async (req, res) => {
  const q = { workspaceId: req.workspace._id };
  if (req.query.invoiceId) q.invoiceId = req.query.invoiceId;
  if (req.query.status) q.status = req.query.status;
  res.json(await ReminderLog.find(q).sort({ sentAt: -1 }).limit(200));
};