const TONES = {
  friendly: {
    greeting: "Hi {client},",
    body: "Just a friendly reminder that invoice {invoice} for {outstanding} is due on {due}. No rush — let me know if you need anything.",
    closing: "Thanks!\n{business}"
  },
  polite: {
    greeting: "Dear {client},",
    body: "I hope you're well. This is a polite reminder regarding invoice {invoice} with a balance of {outstanding}, due on {due}.",
    closing: "Kind regards,\n{business}"
  },
  professional: {
    greeting: "Hello {client},",
    body: "This message is a reminder that invoice {invoice} in the amount of {outstanding} was due on {due}. Please arrange payment at your earliest convenience.",
    closing: "Best regards,\n{business}"
  },
  firm: {
    greeting: "Dear {client},",
    body: "Invoice {invoice} for {outstanding} is now {days} days overdue. Please remit payment immediately to avoid further action.",
    closing: "Sincerely,\n{business}"
  },
  urgent: {
    greeting: "Dear {client},",
    body: "Urgent: invoice {invoice} for {outstanding} is {days} days past due. Please make payment today.",
    closing: "Regards,\n{business}"
  },
  final: {
    greeting: "Dear {client},",
    body: "This is a final notice for invoice {invoice} ({outstanding}), which is {days} days overdue. Immediate payment is required.",
    closing: "Sincerely,\n{business}"
  }
};

export function generateReminderEmail(input) {
  const tone = TONES[input.tone] || TONES.professional;
  const ctx = {
    client: input.clientName || "there",
    business: input.businessName || "",
    invoice: input.invoiceNumber || "",
    outstanding: `${input.outstandingAmount ?? 0} ${input.currency || "USD"}`,
    due: input.dueDate ? new Date(input.dueDate).toDateString() : "",
    days: input.daysOverdue ?? 0
  };
  const sub = (s) => s.replace(/\{(\w+)\}/g, (_, k) => ctx[k] ?? "");
  const subject = `Payment reminder – Invoice ${ctx.invoice}`;
  const body = `${sub(tone.greeting)}\n\n${sub(tone.body)}\n\n${sub(tone.closing)}`;
  return { subject, body };
}