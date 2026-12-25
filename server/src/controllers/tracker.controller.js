import { Invoice } from "../models/Invoice.js";
import { agingBuckets } from "../services/aging.js";

export const stats = async (req, res) => {
  const invoices = await Invoice.find({ workspaceId: req.workspace._id }).lean();
  const now = new Date();
  const totals = {
    totalInvoices: invoices.length,
    totalInvoiced: 0, totalCollected: 0, totalOutstanding: 0, overdueAmount: 0,
    partiallyPaid: 0, paid: 0, upcoming: 0, overdue: 0
  };
  invoices.forEach(i => {
    totals.totalInvoiced += i.totals?.total || 0;
    totals.totalCollected += i.amountPaid || 0;
    totals.totalOutstanding += i.totals?.balanceDue || 0;
    if (i.status === "paid") totals.paid++;
    else if (i.status === "partially_paid") totals.partiallyPaid++;
    if ((i.totals?.balanceDue || 0) > 0 && new Date(i.dueDate) < now) {
      totals.overdue++; totals.overdueAmount += i.totals.balanceDue;
    } else if (new Date(i.dueDate) >= now) {
      totals.upcoming++;
    }
  });
  totals.collectionRate = totals.totalInvoiced
    ? +(totals.totalCollected / totals.totalInvoiced * 100).toFixed(1) : 0;
  res.json(totals);
};

export const overdue = async (req, res) => {
  const invoices = await Invoice.find({ workspaceId: req.workspace._id }).lean();
  const now = Date.now();
  const enriched = invoices
    .filter(i => (i.totals?.balanceDue || 0) > 0 && !["void","cancelled"].includes(i.status))
    .map(i => {
      const days = Math.max(0, Math.floor((now - new Date(i.dueDate)) / 86400000));
      let category = "Upcoming";
      if (new Date(i.dueDate) < now) {
        if (days <= 7) category = "Recently overdue";
        else if (days <= 30) category = "Moderate";
        else if (days <= 60) category = "High priority";
        else category = "Critical";
      }
      return { ...i, daysOverdue: days, category };
    });
  res.json(enriched);
};

export const aging = async (req, res) => {
  const invoices = await Invoice.find({ workspaceId: req.workspace._id }).lean();
  res.json(agingBuckets(invoices));
};

export const exportCsv = async (req, res) => {
  const invoices = await Invoice.find({ workspaceId: req.workspace._id }).lean();
  const header = "invoiceNumber,client,dueDate,status,total,balanceDue\n";
  const rows = invoices.map(i =>
    `${i.invoiceNumber},${(i.client?.name || "").replace(/,/g," ")},${new Date(i.dueDate).toISOString().slice(0,10)},${i.status},${i.totals?.total || 0},${i.totals?.balanceDue || 0}`
  ).join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=invoices.csv");
  res.send(header + rows);
};