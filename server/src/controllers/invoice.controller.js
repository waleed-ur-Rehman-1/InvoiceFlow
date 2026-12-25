import crypto from "crypto";
import { Invoice } from "../models/Invoice.js";
import { calculateInvoice, computeStatus } from "../services/invoiceCalc.js";

export const list = async (req, res) => {
  const q = { workspaceId: req.workspace._id };
  if (req.query.status) q.status = req.query.status;
  if (req.query.clientId) q.clientId = req.query.clientId;
  const docs = await Invoice.find(q).sort({ createdAt: -1 }).limit(200);
  res.json(docs);
};

export const get = async (req, res) => {
  const doc = await Invoice.findOne({ _id: req.params.id, workspaceId: req.workspace._id });
  if (!doc) return res.status(404).json({ error: "Not found" });
  res.json(doc);
};

export const create = async (req, res) => {
  const totals = calculateInvoice(req.body);
  const invoice = await Invoice.create({
    ...req.body,
    workspaceId: req.workspace._id,
    userId: req.user.id,
    totals,
    publicToken: crypto.randomBytes(16).toString("hex")
  });
  res.json(invoice);
};

export const update = async (req, res) => {
  const doc = await Invoice.findOne({ _id: req.params.id, workspaceId: req.workspace._id });
  if (!doc) return res.status(404).json({ error: "Not found" });
  const merged = { ...doc.toObject(), ...req.body };
  merged.totals = calculateInvoice(merged);
  merged.status = computeStatus(merged);
  Object.assign(doc, merged);
  await doc.save();
  res.json(doc);
};

export const remove = async (req, res) => {
  await Invoice.deleteOne({ _id: req.params.id, workspaceId: req.workspace._id });
  res.json({ ok: true });
};

export const duplicate = async (req, res) => {
  const src = await Invoice.findOne({ _id: req.params.id, workspaceId: req.workspace._id }).lean();
  if (!src) return res.status(404).json({ error: "Not found" });
  delete src._id; delete src.publicToken; delete src.createdAt; delete src.updatedAt;
  src.invoiceNumber = `${src.invoiceNumber}-COPY`;
  src.status = "draft"; src.amountPaid = 0;
  src.publicToken = crypto.randomBytes(16).toString("hex");
  const dup = await Invoice.create(src);
  res.json(dup);
};

export const markPaid = async (req, res) => {
  const doc = await Invoice.findOne({ _id: req.params.id, workspaceId: req.workspace._id });
  if (!doc) return res.status(404).json({ error: "Not found" });
  doc.amountPaid = doc.totals.total;
  doc.totals.balanceDue = 0;
  doc.status = "paid";
  await doc.save();
  res.json(doc);
};

export const share = async (req, res) => {
  const doc = await Invoice.findOne({ _id: req.params.id, workspaceId: req.workspace._id });
  if (!doc) return res.status(404).json({ error: "Not found" });
  if (!doc.publicToken) doc.publicToken = crypto.randomBytes(16).toString("hex");
  await doc.save();
  res.json({ url: `${process.env.APP_URL}/i/${doc.publicToken}` });
};