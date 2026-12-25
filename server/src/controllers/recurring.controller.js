import { RecurringInvoice } from "../models/RecurringInvoice.js";
import { calculateInvoice } from "../services/invoiceCalc.js";

export function computeNextRun(from, frequency, interval = 1) {
  const d = new Date(from);
  switch (frequency) {
    case "daily": d.setDate(d.getDate() + interval); break;
    case "weekly": d.setDate(d.getDate() + 7 * interval); break;
    case "monthly": d.setMonth(d.getMonth() + interval); break;
    case "quarterly": d.setMonth(d.getMonth() + 3 * interval); break;
    case "yearly": d.setFullYear(d.getFullYear() + interval); break;
    default: d.setMonth(d.getMonth() + 1);
  }
  return d;
}

export const list = async (req, res) =>
  res.json(await RecurringInvoice.find({ workspaceId: req.workspace._id }).sort({ createdAt: -1 }));

export const create = async (req, res) => {
  const totals = calculateInvoice(req.body);
  const nextRunAt = req.body.nextRunAt ? new Date(req.body.nextRunAt) : new Date();
  const doc = await RecurringInvoice.create({
    ...req.body,
    workspaceId: req.workspace._id,
    userId: req.user.id,
    nextRunAt,
    totals
  });
  res.json(doc);
};

export const update = async (req, res) => {
  const doc = await RecurringInvoice.findOneAndUpdate(
    { _id: req.params.id, workspaceId: req.workspace._id },
    req.body, { new: true }
  );
  if (!doc) return res.status(404).json({ error: "Not found" });
  res.json(doc);
};

export const remove = async (req, res) => {
  await RecurringInvoice.deleteOne({ _id: req.params.id, workspaceId: req.workspace._id });
  res.json({ ok: true });
};

export const toggle = async (req, res) => {
  const doc = await RecurringInvoice.findOne({ _id: req.params.id, workspaceId: req.workspace._id });
  if (!doc) return res.status(404).json({ error: "Not found" });
  doc.active = !doc.active;
  await doc.save();
  res.json(doc);
};