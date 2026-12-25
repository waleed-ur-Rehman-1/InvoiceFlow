const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export function calculateInvoice(input) {
  const lines = input.lines || [];
  const subtotal = r2(lines.reduce((s, l) => s + (l.quantity || 0) * (l.unitPrice || 0), 0));
  const discount = r2(input.discount || 0);
  const shipping = r2(input.shipping || 0);
  const otherCharges = r2(input.otherCharges || 0);
  const taxAfterDiscount = input.taxAfterDiscount !== false;
  const taxableAmount = r2(subtotal - discount);

  // If any line has its own taxRate, use line-level tax; otherwise global taxRate
  const hasLineTax = lines.some(l => l.taxRate != null && !Number.isNaN(Number(l.taxRate)));
  let tax = 0;
  if (hasLineTax) {
    tax = r2(lines.reduce((s, l) => {
      const rate = l.taxRate != null ? Number(l.taxRate) : 0;
      const base = (l.quantity || 0) * (l.unitPrice || 0);
      return s + base * (rate / 100);
    }, 0));
    // Apply proportional discount reduction if discount exists and taxAfterDiscount
    if (taxAfterDiscount && subtotal > 0 && discount > 0) {
      tax = r2(tax * (taxableAmount / subtotal));
    }
  } else {
    const taxRate = Number(input.taxRate || 0);
    tax = r2((taxAfterDiscount ? taxableAmount : subtotal) * (taxRate / 100));
  }

  const total = r2(taxAfterDiscount
    ? taxableAmount + tax + shipping + otherCharges
    : subtotal + tax - discount + shipping + otherCharges);
  const amountPaid = r2(input.amountPaid || 0);
  const balanceDue = r2(total - amountPaid);

  return { subtotal, discount, taxableAmount, tax, shipping, otherCharges, total, amountPaid, balanceDue };
}

export function computeStatus(invoice) {
  if (["void", "cancelled"].includes(invoice.status)) return invoice.status;
  const bal = invoice.totals?.balanceDue ?? 0;
  if (bal <= 0) return "paid";
  if (invoice.amountPaid > 0) return "partially_paid";
  if (invoice.dueDate && new Date(invoice.dueDate) < new Date()) return "overdue";
  return invoice.status === "viewed" ? "viewed" : "sent";
}