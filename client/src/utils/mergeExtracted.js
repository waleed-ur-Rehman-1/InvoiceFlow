export function mergeExtracted(prev, d) {
  const next = { ...prev };
  if (d.invoiceNumber) next.invoiceNumber = d.invoiceNumber;
  if (d.issueDate) next.issueDate = d.issueDate;
  if (d.dueDate) next.dueDate = d.dueDate;
  if (d.paymentTerms) next.paymentTerms = d.paymentTerms;
  if (d.poNumber) next.poNumber = d.poNumber;
  if (d.currency) next.currency = d.currency;

  if (d.business) {
    next.business = {
      ...prev.business,
      name: d.business.name || prev.business.name,
      email: d.business.email || prev.business.email,
      phone: d.business.phone || prev.business.phone,
      address: d.business.address || prev.business.address
    };
  }
  if (d.client) {
    next.client = {
      name: d.client.name || prev.client.name,
      email: d.client.email || prev.client.email,
      address: d.client.address || prev.client.address,
      taxId: d.client.taxId || prev.client.taxId
    };
  }
  if (d.lines?.length) {
    next.lines = d.lines.map(l => ({
      description: l.description || "",
      quantity: l.quantity || 1,
      unitPrice: l.unitPrice || 0,
      taxRate: l.taxRate ?? null
    }));
  }
  if (d.taxRate != null) next.taxRate = d.taxRate;
  if (d.discount != null) next.discount = d.discount;
  if (d.shipping != null) next.shipping = d.shipping;
  if (d.amountPaid != null) next.amountPaid = d.amountPaid;
  if (d.notes) next.notes = d.notes;
  if (d.terms) next.terms = d.terms;
  if (d.bankDetails) next.bankDetails = d.bankDetails;
  if (d.paymentLink) {
    next.paymentLink = d.paymentLink;
    next.paymentInstructions = d.paymentLink;
  }
  return next;
}