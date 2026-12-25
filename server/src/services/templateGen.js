export const PLACEHOLDERS = [
  "client_name","business_name","invoice_number","invoice_amount",
  "outstanding_amount","due_date","days_overdue","payment_link"
];

export function substituteTemplate(content, ctx) {
  return content.replace(/\{\{(\w+)\}\}/g, (_, k) => ctx[k] ?? "");
}

export const DEFAULT_TEMPLATES = [
  { name: "Friendly reminder", category: "friendly", content: "Hi {{client_name}}, just a friendly reminder about invoice {{invoice_number}} ({{outstanding_amount}}), due {{due_date}}. Thanks!" },
  { name: "First reminder", category: "first", content: "Hi {{client_name}}, this is a reminder for invoice {{invoice_number}} for {{outstanding_amount}}, due {{due_date}}." },
  { name: "Overdue reminder", category: "overdue", content: "Hi {{client_name}}, invoice {{invoice_number}} ({{outstanding_amount}}) is now {{days_overdue}} days overdue." },
  { name: "Second reminder", category: "second", content: "Hi {{client_name}}, a second reminder for invoice {{invoice_number}} — {{outstanding_amount}} outstanding since {{due_date}}." },
  { name: "Urgent request", category: "urgent", content: "Hi {{client_name}}, invoice {{invoice_number}} for {{outstanding_amount}} is now {{days_overdue}} days overdue. Please pay today." },
  { name: "Final notice", category: "final", content: "Hi {{client_name}}, final notice: invoice {{invoice_number}} ({{outstanding_amount}}) is {{days_overdue}} days overdue." },
  { name: "Partial payment request", category: "partial", content: "Hi {{client_name}}, could you pay part of invoice {{invoice_number}} ({{outstanding_amount}}) to reduce the balance?" },
  { name: "Payment confirmation", category: "confirmation", content: "Hi {{client_name}}, we received your payment for invoice {{invoice_number}}. Thank you!" },
  { name: "Thank you", category: "thanks", content: "Hi {{client_name}}, thank you for your payment of {{invoice_number}}." },
  { name: "Recurring reminder", category: "recurring", content: "Hi {{client_name}}, your recurring invoice {{invoice_number}} for {{invoice_amount}} is ready." },
  { name: "Retainer reminder", category: "retainer", content: "Hi {{client_name}}, retainer payment for {{invoice_number}} is due {{due_date}}." },
  { name: "Late follow-up", category: "late", content: "Hi {{client_name}}, following up on the late invoice {{invoice_number}}." },
  { name: "Due tomorrow", category: "due_tomorrow", content: "Hi {{client_name}}, invoice {{invoice_number}} ({{outstanding_amount}}) is due tomorrow." },
  { name: "Payment arrangement", category: "arrangement", content: "Hi {{client_name}}, would you like to arrange a payment plan for invoice {{invoice_number}}?" },
  { name: "Disputed invoice", category: "dispute", content: "Hi {{client_name}}, let's resolve the dispute on invoice {{invoice_number}}." }
];