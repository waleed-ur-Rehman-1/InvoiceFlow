import { Invoice } from "../models/Invoice.js";
import { Payment } from "../models/Payment.js";

export const summary = async (req, res) => {
  const [invoices, payments] = await Promise.all([
    Invoice.find({ workspaceId: req.workspace._id }).lean(),
    Payment.find({ workspaceId: req.workspace._id }).lean()
  ]);

  const monthly = {};
  const clientWise = {};
  const methodWise = {};
  let paidTotal = 0, paidCount = 0, daysToPaySum = 0;

  invoices.forEach(i => {
    const m = new Date(i.issueDate || i.createdAt).toISOString().slice(0, 7);
    monthly[m] = monthly[m] || { invoiced: 0, collected: 0, outstanding: 0 };
    monthly[m].invoiced += i.totals?.total || 0;
    monthly[m].collected += i.amountPaid || 0;
    monthly[m].outstanding += i.totals?.balanceDue || 0;

    const cname = i.client?.name || "Unknown";
    clientWise[cname] = clientWise[cname] || { invoiced: 0, collected: 0 };
    clientWise[cname].invoiced += i.totals?.total || 0;
    clientWise[cname].collected += i.amountPaid || 0;
  });

  payments.forEach(p => {
    methodWise[p.method] = (methodWise[p.method] || 0) + p.amount;
    paidTotal += p.amount;
    paidCount++;
  });

  // Average days to pay: for each fully paid invoice, find first payment date
  for (const i of invoices) {
    if (i.status !== "paid") continue;
    const first = payments.find(p => String(p.invoiceId) === String(i._id));
    if (first && i.issueDate) {
      daysToPaySum += Math.floor((new Date(first.paidAt) - new Date(i.issueDate)) / 86400000);
    }
  }
  const avgDaysToPay = paidCount > 0 && invoices.some(i => i.status === "paid")
    ? Math.round(daysToPaySum / invoices.filter(i => i.status === "paid").length)
    : 0;

  // Sort top clients
  const topClients = Object.entries(clientWise)
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.invoiced - a.invoiced)
    .slice(0, 10);

  res.json({
    monthly,
    clientWise,
    topClients,
    methodWise,
    metrics: {
      paidTotal: Math.round(paidTotal * 100) / 100,
      paidCount,
      avgDaysToPay
    }
  });
};