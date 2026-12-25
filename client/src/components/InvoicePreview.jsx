import { memo } from "react";
import { getCurrency } from "../data/currencies.js";
import { getInvoiceTemplate } from "../data/invoiceTemplates.js";

const fmt = (n) =>
  Number(n || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

function InvoicePreview({ form }) {
  const cur = getCurrency(form.currency);
  const tpl = getInvoiceTemplate(form.template);
  const accent = form.themeColor || form.business?.brandColor || tpl.accent;
  const ink = form.fontColor || "#111827";
  const labels = {
    invoice: form.labels?.invoice || "INVOICE",
    from: form.labels?.from || "From",
    billTo: form.labels?.billTo || "Bill To",
    shipTo: form.labels?.shipTo || "Ship To"
  };

  const lines = form.lines?.length
    ? form.lines
    : [{ description: "", quantity: 0, unitPrice: 0, taxRate: form.taxRate }];

  const subtotal = lines.reduce(
    (s, l) => s + (l.quantity || 0) * (l.unitPrice || 0),
    0
  );
  const taxable = subtotal - (form.discount || 0);
  const hasLineTax = lines.some(l => l.taxRate != null && l.taxRate !== "");
  let tax = 0;
  if (hasLineTax) {
    tax = lines.reduce((s, l) => {
      const r = l.taxRate != null ? Number(l.taxRate) : 0;
      return s + (l.quantity || 0) * (l.unitPrice || 0) * (r / 100);
    }, 0);
    if (subtotal > 0 && form.discount > 0) tax *= taxable / subtotal;
  } else {
    tax = taxable * ((form.taxRate || 0) / 100);
  }
  const total = taxable + tax + (form.shipping || 0);
  const balanceDue = total - (form.amountPaid || 0);

  const isModern = [
    "modern", "service", "consulting", "sales", "delivery",
    "medical", "hotel", "microsoft", "freelance", "construction"
  ].includes(tpl.layout);
  const isZoho = tpl.layout === "zoho";
  const isClassic = tpl.layout === "classic";
  const isSpreadsheet = tpl.layout === "spreadsheet";

  return (
    <div
      className="bg-white shadow-xl rounded-md overflow-hidden border border-slate-200 text-slate-900"
      style={{ width: "100%", minHeight: 760, color: ink, fontFamily: "Inter, sans-serif" }}
    >
      {/* ============ HEADER ============ */}
      {isModern ? (
        // Modern: bold colored bar
        <div
          className="px-8 py-6 flex items-start justify-between"
          style={{ background: accent, color: "#fff" }}
        >
          <div className="flex items-center gap-3">
            {form.business?.logoUrl && (
              <img
                src={form.business.logoUrl}
                alt=""
                className="h-12 w-16 object-contain bg-white/10 rounded p-1"
              />
            )}
            <div>
              <div className="text-lg font-bold">
                {form.business?.name || "Your Company"}
              </div>
              <div className="text-xs opacity-90 max-w-xs whitespace-pre-line">
                {form.business?.address}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold tracking-wide">
              {labels.invoice}
            </div>
            <div className="text-sm opacity-90">#{form.invoiceNumber || "-"}</div>
          </div>
        </div>
      ) : isClassic ? (
        // Classic: traditional centered letterhead
        <div className="px-8 pt-8 pb-4">
          <div className="text-center border-b-2 border-slate-800 pb-4 mb-4">
            {form.business?.logoUrl && (
              <img
                src={form.business.logoUrl}
                alt=""
                className="h-16 mx-auto mb-2 object-contain"
              />
            )}
            <div
              className="text-xl font-bold"
              style={{ color: accent }}
            >
              {form.business?.name || "Your Company"}
            </div>
            {form.business?.address && (
              <div className="text-xs text-slate-600 mt-1 whitespace-pre-line">
                {form.business.address}
              </div>
            )}
            {(form.business?.email || form.business?.phone) && (
              <div className="text-xs text-slate-500 mt-0.5">
                {[form.business.email, form.business.phone].filter(Boolean).join("  ·  ")}
              </div>
            )}
          </div>
          <div className="text-center">
            <div
              className="text-lg font-bold tracking-widest uppercase"
              style={{ color: ink }}
            >
              {labels.invoice}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              #{form.invoiceNumber || "-"}
            </div>
          </div>
        </div>
      ) : (
        // Default / Zoho / Simple / Blank
        <div className="px-8 pt-8 pb-4 flex items-start justify-between">
          <div>
            {form.business?.logoUrl ? (
              <img
                src={form.business.logoUrl}
                alt=""
                className="h-14 w-20 object-contain mb-2"
              />
            ) : (
              <div className="text-lg font-bold">
                {form.business?.name || "Your Company"}
              </div>
            )}
            {form.business?.logoUrl && (
              <div className="text-sm font-bold">
                {form.business?.name || "Your Company"}
              </div>
            )}
            <div className="text-xs text-slate-500 whitespace-pre-line">
              {form.business?.address}
            </div>
          </div>
          <div className="text-right">
            <div
              className="text-2xl font-extrabold"
              style={{ color: isZoho ? ink : accent }}
            >
              {labels.invoice}
            </div>
            {isZoho && (
              <div className="text-[10px] text-slate-400">
                Powered by InvoiceFlow
              </div>
            )}
          </div>
        </div>
      )}

      <div className="px-8 pb-8">
        {/* ============ PARTY INFO ============ */}
        <div className="grid grid-cols-3 gap-4 mt-2 text-xs">
          <div>
            <div className="uppercase text-[10px] font-bold text-slate-400 mb-1">
              {labels.from}
            </div>
            <div className="font-semibold">
              {form.business?.name || "Your Company"}
            </div>
            <div className="text-slate-500 whitespace-pre-line">
              {form.business?.address}
            </div>
            <div className="text-slate-500">{form.business?.email}</div>
            <div className="text-slate-500">{form.business?.phone}</div>
          </div>
          <div>
            <div
              className="uppercase text-[10px] font-bold mb-1"
              style={{ color: isZoho || isClassic ? accent : undefined }}
            >
              {labels.billTo}:
            </div>
            <div className="font-semibold">
              {form.client?.name || "Client Name"}
            </div>
            <div className="text-slate-500 whitespace-pre-line">
              {form.client?.address}
            </div>
            <div className="text-slate-500">{form.client?.email}</div>
            {form.client?.taxId && (
              <div className="text-slate-500">Tax ID: {form.client.taxId}</div>
            )}
          </div>
          <div>
            {(form.shipTo?.name || form.shipTo?.address) && (
              <>
                <div className="uppercase text-[10px] font-bold text-slate-400 mb-1">
                  {labels.shipTo}
                </div>
                <div className="font-semibold">{form.shipTo.name}</div>
                <div className="text-slate-500 whitespace-pre-line">
                  {form.shipTo.address}
                </div>
              </>
            )}
          </div>
        </div>

        {/* ============ META ROW ============ */}
        <div className="mt-4 grid grid-cols-4 gap-2 text-xs border-y border-slate-200 py-2">
          <div>
            <div className="text-[10px] text-slate-400 uppercase">Invoice #</div>
            <div className="font-semibold">{form.invoiceNumber || "-"}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase">Invoice Date</div>
            <div className="font-semibold">{form.issueDate || "-"}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase">Due Date</div>
            <div className="font-semibold">{form.dueDate || "-"}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400 uppercase">Terms</div>
            <div className="font-semibold">{form.paymentTerms || "Net 14"}</div>
          </div>
        </div>

        {/* ============ LINE ITEMS TABLE ============ */}
        <table className="w-full mt-4 text-xs border-collapse">
          <thead>
            <tr
              style={{
                background: isZoho || isClassic ? "#f1f5f9" : accent,
                color: isZoho || isClassic ? "#475569" : "#fff"
              }}
            >
              <th className="text-left p-2">Item Description</th>
              <th className="text-right p-2 w-12">Qty</th>
              <th className="text-right p-2 w-20">Rate</th>
              <th className="text-right p-2 w-14">Tax</th>
              <th className="text-right p-2 w-24">Amount</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => {
              const amt = (l.quantity || 0) * (l.unitPrice || 0);
              const tr =
                l.taxRate != null && l.taxRate !== ""
                  ? l.taxRate
                  : form.taxRate || 0;
              const cellClass = `p-2 border-b border-slate-100 ${
                isSpreadsheet ? "border-x border-slate-200" : ""
              }`;
              return (
                <tr key={i} className={isSpreadsheet && i % 2 ? "bg-slate-50" : ""}>
                  <td className={cellClass}>{l.description || "—"}</td>
                  <td className={`${cellClass} text-right`}>{l.quantity}</td>
                  <td className={`${cellClass} text-right`}>{fmt(l.unitPrice)}</td>
                  <td className={`${cellClass} text-right`}>{tr}%</td>
                  <td className={`${cellClass} text-right font-medium`}>
                    {fmt(amt)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* ============ TOTALS ============ */}
        <div className="flex justify-end mt-4">
          <div className="w-64 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Sub Total</span>
              <span>
                {cur.symbol}
                {fmt(subtotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">
                {form.taxLabel || "Tax"} ({form.taxRate}%)
              </span>
              <span>
                {cur.symbol}
                {fmt(tax)}
              </span>
            </div>
            {form.discount > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-500">Discount</span>
                <span>
                  -{cur.symbol}
                  {fmt(form.discount)}
                </span>
              </div>
            )}
            {form.shipping > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-500">Shipping</span>
                <span>
                  {cur.symbol}
                  {fmt(form.shipping)}
                </span>
              </div>
            )}
            <div className="flex justify-between font-bold border-t border-slate-200 pt-1 text-sm">
              <span>TOTAL</span>
              <span>
                {cur.symbol}
                {fmt(total)}
              </span>
            </div>
            {form.amountPaid > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Paid</span>
                <span>
                  -{cur.symbol}
                  {fmt(form.amountPaid)}
                </span>
              </div>
            )}
            <div
              className="flex justify-between font-bold px-2 py-1.5 rounded text-white"
              style={{ background: accent }}
            >
              <span>Balance Due</span>
              <span>
                {cur.symbol}
                {fmt(balanceDue)}
              </span>
            </div>
          </div>
        </div>

        {/* ============ NOTES / TERMS / BANK / PAYMENT ============ */}
        <div className="mt-6 grid grid-cols-2 gap-4 text-xs">
          {form.notes && (
            <div>
              <div className="font-bold text-slate-500 uppercase text-[10px]">
                Notes
              </div>
              <div className="text-slate-700 whitespace-pre-line">
                {form.notes}
              </div>
            </div>
          )}
          {form.terms && (
            <div>
              <div className="font-bold text-slate-500 uppercase text-[10px]">
                Terms &amp; Conditions
              </div>
              <div className="text-slate-700 whitespace-pre-line">
                {form.terms}
              </div>
            </div>
          )}
          {form.bankDetails && (
            <div>
              <div className="font-bold text-slate-500 uppercase text-[10px]">
                Bank Details
              </div>
              <div className="text-slate-700 whitespace-pre-line">
                {form.bankDetails}
              </div>
            </div>
          )}
          {form.paymentInstructions && (
            <div>
              <div className="font-bold text-slate-500 uppercase text-[10px]">
                Payment Instructions
              </div>
              <div className="text-slate-700 whitespace-pre-line">
                {form.paymentInstructions}
              </div>
            </div>
          )}
        </div>

        {form.paymentLink && (
          <div className="mt-3 text-xs">
            <span className="font-bold text-slate-500">Pay Online: </span>
            <span style={{ color: accent }}>{form.paymentLink}</span>
          </div>
        )}

        {isZoho && (
          <div className="mt-6 pt-3 border-t border-slate-200 text-[10px] text-slate-500 flex justify-between">
            <span>+ Add Payment Gateway</span>
            <span>Crafted with ease using InvoiceFlow</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(InvoicePreview);