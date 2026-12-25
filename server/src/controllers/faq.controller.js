import { FAQ } from "../models/FAQ.js";

const DEFAULTS = [
  { order: 1, question: "Is InvoiceFlow really free?", answer: "Yes. The invoice generator, reminder email generator and template generator are 100% free and don't require an account. You can download PDFs immediately." },
  { order: 2, question: "What's included in Free vs Pro?", answer: "Free: public tools, up to 10 saved clients, 5 saved invoices per month, basic tracking. Pro ($19/mo): unlimited everything + automated reminders, recurring invoices, custom branding, advanced analytics, CSV exports." },
  { order: 3, question: "Do I need to give a credit card to sign up?", answer: "No. You can use the free tier forever without a card. We only ask for a card when you upgrade to Pro." },
  { order: 4, question: "How does billing work?", answer: "Billing is handled securely by Stripe. You can choose monthly ($19) or yearly ($190 — 2 months free). Cancel anytime from the billing portal." },
  { order: 5, question: "Can I get a refund?", answer: "Yes — 14-day money-back guarantee on your first Pro charge. Email support@invoiceflow.app for a full refund." },
  { order: 6, question: "Do you sell my data?", answer: "Never. We don't sell data. We don't run ads. Your invoices and clients belong to you." },
  { order: 7, question: "Is my data secure?", answer: "Yes. All traffic is TLS encrypted, passwords are bcrypt-hashed, and we isolate every workspace so users can never see each other's data." },
  { order: 8, question: "Can I export my data?", answer: "Yes. CSV exports are available on Pro. On Free you can download individual invoice PDFs and delete your account anytime." },
  { order: 9, question: "Does automated reminders work for any invoice?", answer: "Yes. The reminder engine runs on BullMQ + Redis and stops automatically the instant an invoice is marked paid, voided or cancelled. You set the schedule per invoice." },
  { order: 10, question: "Can I use InvoiceFlow for my agency?", answer: "Yes. Pro supports multiple clients, recurring invoices and custom branding. Team/agency seats are on the roadmap." },
  { order: 11, question: "What currencies do you support?", answer: "Every ISO currency. You set the currency per invoice and per client." },
  { order: 12, question: "How do I cancel Pro?", answer: "Open the Billing portal (Dashboard → Billing → Manage). Click Cancel. You keep Pro until the end of the current period, then drop to Free automatically." }
];

export const list = async (_req, res) => {
  let docs = await FAQ.find().sort({ order: 1 }).lean();
  if (!docs.length) {
    await FAQ.insertMany(DEFAULTS);
    docs = await FAQ.find().sort({ order: 1 }).lean();
  }
  res.json(docs);
};

export const create = async (req, res) =>
  res.json(await FAQ.create(req.body));

export const update = async (req, res) =>
  res.json(await FAQ.findByIdAndUpdate(req.params.id, req.body, { new: true }));

export const remove = async (req, res) => {
  await FAQ.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
};