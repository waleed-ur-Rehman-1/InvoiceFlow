import { Policy } from "../models/Policy.js";

const DEFAULTS = {
  privacy: {
    title: "Privacy Policy",
    content: `# Privacy Policy

Last updated: ${new Date().toDateString()}

## 1. Data we collect
- Account data: email, name, hashed password
- Business data: invoices, clients, payments you enter
- Usage data: IP, browser, pages visited (analytics)
- Payment data: handled by Stripe — we never see your card

## 2. How we use it
We use your data solely to operate InvoiceFlow. We never sell your data.

## 3. Storage & security
All data is encrypted in transit (TLS). Passwords are hashed with bcrypt. Database access is restricted.

## 4. Your rights
You can export or delete your data at any time from your account settings or by emailing support@invoiceflow.app.

## 5. Contact
For privacy questions: privacy@invoiceflow.app`
  },
  terms: {
    title: "Terms of Service",
    content: `# Terms of Service

Last updated: ${new Date().toDateString()}

## 1. Acceptance
By using InvoiceFlow you agree to these terms.

## 2. Your account
You are responsible for your login credentials and all activity in your workspace.

## 3. Acceptable use
Do not use InvoiceFlow for illegal activity, fraud, spam, or to send unsolicited emails.

## 4. Subscriptions
Paid plans renew automatically. You can cancel at any time; access continues until the end of the paid period.

## 5. Data ownership
You own your invoices, clients and payments. We only store and process them to provide the service.

## 6. Termination
We may suspend accounts that violate these terms.

## 7. Liability
InvoiceFlow is provided "as is". We are not liable for indirect damages.

## 8. Changes
We may update these terms. Continued use means acceptance.`
  },
  refund: {
    title: "Refund Policy",
    content: `# Refund Policy

Last updated: ${new Date().toDateString()}

## 14-day money-back guarantee
If you are not satisfied with InvoiceFlow Pro within 14 days of your first paid charge, email support@invoiceflow.app and we will refund you in full — no questions asked.

## After 14 days
Subscriptions are non-refundable, but you can cancel at any time to stop future charges.

## How to cancel
Go to Dashboard → Billing → Manage subscription → Cancel. Or use the Stripe billing portal.

## Canceled subscriptions
You keep Pro access until the end of the current billing period.`
  },
  cookies: {
    title: "Cookie Policy",
    content: `# Cookie Policy

Last updated: ${new Date().toDateString()}

We use:
- **Essential cookies** — to keep you logged in (required)
- **Analytics cookies** — anonymous traffic analytics (optional)

We do not use advertising cookies. You can clear cookies anytime from your browser.`
  }
};

export const list = async (_req, res) => {
  const docs = await Policy.find().lean();
  res.json(docs);
};

export const get = async (req, res) => {
  const { slug } = req.params;
  let doc = await Policy.findOne({ slug }).lean();
  if (!doc && DEFAULTS[slug]) {
    doc = await Policy.create({ slug, ...DEFAULTS[slug] });
    doc = doc.toObject();
  }
  if (!doc) return res.status(404).json({ error: "Policy not found" });
  res.json(doc);
};

export const upsert = async (req, res) => {
  const { slug } = req.params;
  const doc = await Policy.findOneAndUpdate(
    { slug },
    { ...req.body, slug },
    { upsert: true, new: true }
  );
  res.json(doc);
};