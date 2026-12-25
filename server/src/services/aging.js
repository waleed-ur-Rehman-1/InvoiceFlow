export function agingBuckets(invoices) {
  const buckets = {
    current: 0,       // not yet due
    "1-30": 0,
    "31-60": 0,
    "61-90": 0,
    "90+": 0
  };
  const now = Date.now();
  invoices.forEach(i => {
    if (["paid","void","cancelled"].includes(i.status)) return;
    const bal = i.totals?.balanceDue || 0;
    if (bal <= 0) return;
    const due = new Date(i.dueDate).getTime();
    if (due > now) { buckets.current += bal; return; }
    const days = Math.floor((now - due) / 86400000);
    if (days <= 30) buckets["1-30"] += bal;
    else if (days <= 60) buckets["31-60"] += bal;
    else if (days <= 90) buckets["61-90"] += bal;
    else buckets["90+"] += bal;
  });
  Object.keys(buckets).forEach(k => {
    buckets[k] = Math.round(buckets[k] * 100) / 100;
  });
  return buckets;
}