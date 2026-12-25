import { Payment } from "../models/Payment.js";
import { Invoice } from "../models/Invoice.js";
import { calculateInvoice, computeStatus } from "../services/invoiceCalc.js";

export const list = async (req, res) =>
  res.json(await Payment.find({ workspaceId: req.workspace._id }).sort({ paidAt: -1 }));

export const create = async (req, res) => {
  const invoice = await Invoice.findOne({ _id: req.body.invoiceId, workspaceId: req.workspace._id });
  if (!invoice) return res.status(404).json({ error: "Invoice not found" });
  const payment = await Payment.create({ ...req.body, workspaceId: req.workspace._id });
  invoice.amountPaid = (invoice.amountPaid || 0) + payment.amount;
  invoice.totals = calculateInvoice({ ...invoice.toObject(), amountPaid: invoice.amountPaid });
  invoice.status = computeStatus(invoice);
  await invoice.save();
  res.json({ payment, invoice });
};