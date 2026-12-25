import crypto from "crypto";
import { calculateInvoice } from "../services/invoiceCalc.js";
import { renderInvoicePdf } from "../services/pdf.js";
import { Invoice } from "../models/Invoice.js";

export const generatePublic = async (req, res) => {
  const totals = calculateInvoice(req.body);
  const data = { ...req.body, totals };
  renderInvoicePdf(data, res);
};

export const generateAndSave = async (req, res) => {
  const totals = calculateInvoice(req.body);
  const invoice = await Invoice.create({
    workspaceId: req.params.workspaceId || undefined,
    userId: req.user?.id,
    invoiceNumber: req.body.invoiceNumber || `INV-${Date.now()}`,
    issueDate: req.body.issueDate || new Date(),
    dueDate: req.body.dueDate || new Date(),
    client: req.body.client,
    business: req.body.business,
    lines: req.body.lines,
    discount: req.body.discount,
    taxRate: req.body.taxRate,
    taxAfterDiscount: req.body.taxAfterDiscount,
    otherCharges: req.body.otherCharges,
    totals,
    amountPaid: 0,
    currency: req.body.currency || "USD",
    notes: req.body.notes,
    terms: req.body.terms,
    paymentInstructions: req.body.paymentInstructions,
    publicToken: crypto.randomBytes(16).toString("hex"),
    status: "draft"
  });
  res.json(invoice);
};