import { useState } from "react";
import { Plus, Trash2, Upload, X, LayoutGrid } from "lucide-react";
import toast from "react-hot-toast";
import { CURRENCIES } from "../data/currencies.js";
import { INVOICE_TEMPLATES } from "../data/invoiceTemplates.js";

export const fmt = (n) =>
  Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function computeTotals(form) {
  const lines = form.lines || [];
  const subtotal = lines.reduce((s, l) => s + (l.quantity || 0) * (l.unitPrice || 0), 0);
  const taxable = subtotal - (form.discount || 0);
  const hasLineTax = lines.some(l => l.taxRate != null && l.taxRate !== "");
  let tax = 0;
  if (hasLineTax) {
    tax = lines.reduce((s, l) => {
      const r = l.taxRate != null ? Number(l.taxRate) : 0;
      return s + (l.quantity || 0) * (l.unitPrice || 0) * (r / 100);
    }, 0);
    if (subtotal > 0 && form.discount > 0) tax *= (taxable / subtotal);
  } else {
    tax = taxable * ((form.taxRate || 0) / 100);
  }
  const total = taxable + tax + (form.shipping || 0);
  const balanceDue = total - (form.amountPaid || 0);
  return { subtotal, taxable, tax, total, balanceDue };
}

export default function InvoiceForm({ form, setForm }) {
  const [showGallery, setShowGallery] = useState(false);
  const { subtotal, tax, total, balanceDue } = computeTotals(form);

  const setB = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setNested = (group, k) => (e) =>
    setForm({ ...form, [group]: { ...form[group], [k]: e.target.value } });

  const setLine = (i, k, v) => {
    const lines = [...form.lines];
    lines[i] = { ...lines[i], [k]: v };
    setForm({ ...form, lines });
  };
  const addLine = () =>
    setForm({ ...form, lines: [...form.lines, { description: "", quantity: 1, unitPrice: 0, taxRate: null }] });
  const removeLine = (i) =>
    setForm({ ...form, lines: form.lines.filter((_, idx) => idx !== i) });

  // Logo upload: max 1MB, 240x240 hint
  const onLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Logo must be an image");
      return;
    }
    if (file.size > 1024 * 1024) {
      toast.error("Maximum logo size is 1MB");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () =>
      setForm({ ...form, business: { ...form.business, logoUrl: reader.result } });
    reader.readAsDataURL(file);
  };
  const clearLogo = () =>
    setForm({ ...form, business: { ...form.business, logoUrl: "" } });

  return (
    <>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">INVOICE</h2>
          <p className="text-xs text-slate-500 mt-1">Fill in the details below</p>
        </div>
        <div className="text-right">
          <label className="block text-xs text-slate-500 mb-1">Invoice #</label>
          <input
            className="w-32 text-right text-3xl font-extrabold text-blue-600 bg-transparent border-b-2 border-blue-200 focus:border-blue-600 focus:outline-none"
            value={form.invoiceNumber}
            onChange={setB("invoiceNumber")}
            placeholder="1"
          />
        </div>
      </div>

      {/* Template gallery trigger + quick theme */}
      <div className="mb-6 p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          <LayoutGrid className="h-4 w-4 text-blue-600" />
          <span className="font-medium">Template:</span>
          <span className="font-semibold text-blue-600">
            {INVOICE_TEMPLATES.find(t => t.id === form.template)?.name || "Standard"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn-secondary text-xs"
            onClick={() => setShowGallery(!showGallery)}>
            {showGallery ? "Hide templates" : "+80 templates / Change"}
          </button>
        </div>
      </div>

      {showGallery && (
        <div className="mb-6 p-4 rounded-lg border border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-semibold">Choose a template</div>
            <button type="button" className="btn-ghost text-xs" onClick={() => setShowGallery(false)}>Close</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {INVOICE_TEMPLATES.map(t => {
              const active = form.template === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setForm({ ...form, template: t.id, themeColor: t.accent })}
                  className={`text-left rounded-lg border p-3 bg-white hover:shadow-md transition ${active ? "border-blue-600 ring-2 ring-blue-200" : "border-slate-200"}`}>
                  <div className="h-20 rounded-md border border-slate-100 mb-2 overflow-hidden bg-white flex flex-col">
                    <div className="h-4" style={{ background: t.accent }} />
                    <div className="flex-1 p-1 space-y-1">
                      <div className="h-1.5 bg-slate-800 rounded w-1/2" />
                      <div className="h-1 bg-slate-300 rounded w-2/3" />
                      <div className="h-1 bg-slate-300 rounded w-1/2" />
                      <div className="h-1 bg-slate-300 rounded w-3/4" />
                    </div>
                  </div>
                  <div className="text-xs font-bold">{t.name}</div>
                  <div className="text-[10px] text-slate-500 line-clamp-2">{t.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* FROM / BILL TO / SHIP TO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-2">Who is this from?</h3>
          <input className="input mb-2" placeholder="Business name"
            value={form.business.name || ""} onChange={setNested("business", "name")} />
          <input className="input mb-2" placeholder="Email"
            value={form.business.email || ""} onChange={setNested("business", "email")} />
          <input className="input mb-2" placeholder="Phone"
            value={form.business.phone || ""} onChange={setNested("business", "phone")} />
          <textarea className="input" rows="2" placeholder="Address"
            value={form.business.address || ""} onChange={setNested("business", "address")} />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-2">Bill To</h3>
          <input className="input mb-2" placeholder="Client name"
            value={form.client.name || ""} onChange={setNested("client", "name")} />
          <input className="input mb-2" placeholder="Client email"
            value={form.client.email || ""} onChange={setNested("client", "email")} />
          <input className="input mb-2" placeholder="Tax ID (optional)"
            value={form.client.taxId || ""} onChange={setNested("client", "taxId")} />
          <textarea className="input" rows="2" placeholder="Billing address"
            value={form.client.address || ""} onChange={setNested("client", "address")} />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Ship To <span className="text-slate-400 font-normal">(optional)</span>
          </h3>
          <input className="input mb-2" placeholder="Recipient name"
            value={form.shipTo?.name || ""} onChange={setNested("shipTo", "name")} />
          <textarea className="input" rows="4" placeholder="Shipping address"
            value={form.shipTo?.address || ""} onChange={setNested("shipTo", "address")} />
        </div>
      </div>

      {/* Branding: Logo + Colors + Labels */}
      <div className="border-t border-slate-200 pt-6 mb-6">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">
          Branding & Customization
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="label">Upload Logo</label>
            {form.business.logoUrl ? (
              <div className="flex items-center gap-3">
                <img src={form.business.logoUrl} alt="Logo preview"
                  className="h-16 w-24 object-contain border border-slate-200 rounded p-1 bg-white" />
                <div className="flex flex-col gap-1">
                  <label className="btn-secondary text-xs cursor-pointer inline-flex">
                    <Upload className="h-3 w-3 mr-1" /> Change
                    <input type="file" accept="image/*" onChange={onLogo} className="hidden" />
                  </label>
                  <button type="button" onClick={clearLogo}
                    className="text-xs text-red-600 hover:underline inline-flex items-center gap-1">
                    <X className="h-3 w-3" /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex items-center justify-center border-2 border-dashed border-slate-300 rounded-lg p-6 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition">
                <div className="text-center">
                  <Upload className="h-6 w-6 mx-auto text-slate-400 mb-1" />
                  <div className="text-sm font-medium text-slate-700">Upload Logo</div>
                  <div className="text-xs text-slate-500 mt-1">
                    240 x 240 pixels @ 72 DPI, Maximum size of 1MB.
                  </div>
                </div>
                <input type="file" accept="image/*" onChange={onLogo} className="hidden" />
              </label>
            )}
          </div>
          <div>
            <label className="label">Theme / Accent Color</label>
            <div className="flex items-center gap-2 mb-2">
              <input type="color"
                value={form.themeColor || "#008060"}
                onChange={setB("themeColor")}
                className="h-10 w-14 border border-slate-300 rounded cursor-pointer" />
              <input className="input" value={form.themeColor || "#008060"} onChange={setB("themeColor")} />
            </div>
            <label className="label">Font Color</label>
            <div className="flex items-center gap-2">
              <input type="color"
                value={form.fontColor || "#111827"}
                onChange={setB("fontColor")}
                className="h-10 w-14 border border-slate-300 rounded cursor-pointer" />
              <input className="input" value={form.fontColor || "#111827"} onChange={setB("fontColor")} />
            </div>
          </div>
        </div>

        {/* Custom Labels + Language */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          <div>
            <label className="label">Currency</label>
            <select className="input" value={form.currency} onChange={setB("currency")}>
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code}>{c.label} ({c.symbol})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Language</label>
            <select className="input" value={form.language || "en"} onChange={setB("language")}>
              <option value="en">English</option>
              <option value="ur">اردو (Urdu)</option>
              <option value="ar">العربية (Arabic)</option>
              <option value="fr">Français</option>
              <option value="es">Español</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
          <div>
            <label className="label">Invoice Label</label>
            <input className="input" value={form.labels?.invoice || "INVOICE"}
              onChange={e => setForm({ ...form, labels: { ...(form.labels || {}), invoice: e.target.value } })} />
          </div>
          <div>
            <label className="label">Bill To Label</label>
            <input className="input" value={form.labels?.billTo || "Bill To"}
              onChange={e => setForm({ ...form, labels: { ...(form.labels || {}), billTo: e.target.value } })} />
          </div>
        </div>
      </div>

      {/* Meta row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div>
          <label className="label">Date</label>
          <input className="input" type="date" value={form.issueDate} onChange={setB("issueDate")} />
        </div>
        <div>
          <label className="label">Payment Terms</label>
          <select className="input" value={form.paymentTerms || "Net 14"} onChange={setB("paymentTerms")}>
            <option>Due on receipt</option>
            <option>Net 7</option>
            <option>Net 14</option>
            <option>Net 30</option>
            <option>Net 45</option>
            <option>Net 60</option>
          </select>
        </div>
        <div>
          <label className="label">Due Date</label>
          <input className="input" type="date" value={form.dueDate} onChange={setB("dueDate")} />
        </div>
        <div>
          <label className="label">PO Number</label>
          <input className="input" placeholder="Optional" value={form.poNumber || ""} onChange={setB("poNumber")} />
        </div>
      </div>

      {/* Line items */}
      <div className="border border-slate-200 rounded-lg overflow-hidden mb-4">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left p-3 text-xs font-semibold text-slate-600 uppercase">Item / Description</th>
              <th className="text-right p-3 text-xs font-semibold text-slate-600 uppercase w-20">Quantity</th>
              <th className="text-right p-3 text-xs font-semibold text-slate-600 uppercase w-28">Rate</th>
              <th className="text-right p-3 text-xs font-semibold text-slate-600 uppercase w-24">Tax %</th>
              <th className="text-right p-3 text-xs font-semibold text-slate-600 uppercase w-28">Amount</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {form.lines.map((l, i) => (
              <tr key={i} className="border-t border-slate-100">
                <td className="p-2">
                  <input className="input" placeholder="Enter item name/description"
                    value={l.description}
                    onChange={e => setLine(i, "description", e.target.value)} />
                </td>
                <td className="p-2">
                  <input className="input text-right" type="number" min="0" step="0.01"
                    value={l.quantity}
                    onChange={e => setLine(i, "quantity", +e.target.value)} />
                </td>
                <td className="p-2">
                  <input className="input text-right" type="number" min="0" step="0.01"
                    value={l.unitPrice}
                    onChange={e => setLine(i, "unitPrice", +e.target.value)} />
                </td>
                <td className="p-2">
                  <input className="input text-right" type="number" min="0" step="0.01"
                    placeholder={String(form.taxRate || 0)}
                    value={l.taxRate ?? ""}
                    onChange={e => setLine(i, "taxRate", e.target.value === "" ? null : +e.target.value)} />
                </td>
                <td className="p-2 text-right font-semibold text-slate-900 whitespace-nowrap">
                  {form.currency} {fmt((l.quantity || 0) * (l.unitPrice || 0))}
                </td>
                <td className="p-2">
                  {form.lines.length > 1 && (
                    <button type="button" onClick={() => removeLine(i)}
                      className="text-red-500 hover:text-red-700 p-1">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button type="button" className="btn-secondary mb-6" onClick={addLine}>
        <Plus className="h-4 w-4 mr-1" /> Add Line Item
      </button>

      {/* Notes / Terms / Bank / Payment link */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="label">Notes</label>
          <textarea className="input" rows="2"
            placeholder="It was great doing business with you."
            value={form.notes || ""} onChange={setB("notes")} />
        </div>
        <div>
          <label className="label">Terms & Conditions</label>
          <textarea className="input" rows="2"
            placeholder="Please make the payment by the due date."
            value={form.terms || ""} onChange={setB("terms")} />
        </div>
        <div>
          <label className="label">Bank Details</label>
          <textarea className="input" rows="2"
            placeholder="Bank name, Account title, Account #, IBAN"
            value={form.bankDetails || ""} onChange={setB("bankDetails")} />
        </div>
        <div>
          <label className="label">Payment Instructions / Gateway Link</label>
          <textarea className="input" rows="2"
            placeholder="https://pay.yourgateway.com/inv-12 or instructions"
            value={form.paymentLink || form.paymentInstructions || ""}
            onChange={e => setForm({ ...form, paymentLink: e.target.value, paymentInstructions: e.target.value })} />
        </div>
      </div>

      {/* Totals */}
      <div className="flex justify-end">
        <div className="w-full md:w-80 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Sub Total</span>
            <span className="font-medium">{form.currency} {fmt(subtotal)}</span>
          </div>
          <div className="flex justify-between items-center text-sm gap-2">
            <span className="text-slate-600">{form.taxLabel || "Tax"}</span>
            <div className="flex items-center gap-1">
              <input className="input text-right py-1 px-2 w-16" type="number" min="0"
                value={form.taxRate} onChange={e => setForm({ ...form, taxRate: +e.target.value })} />
              <span className="text-slate-500">%</span>
            </div>
          </div>
          <div className="flex justify-between items-center text-sm gap-2">
            <span className="text-slate-600">Discount</span>
            <input className="input text-right py-1 px-2 w-24" type="number" min="0"
              value={form.discount} onChange={e => setForm({ ...form, discount: +e.target.value })} />
          </div>
          <div className="flex justify-between items-center text-sm gap-2">
            <span className="text-slate-600">Shipping</span>
            <input className="input text-right py-1 px-2 w-24" type="number" min="0"
              value={form.shipping || 0} onChange={e => setForm({ ...form, shipping: +e.target.value })} />
          </div>
          <div className="border-t border-slate-200 pt-2 flex justify-between text-base font-semibold">
            <span>TOTAL</span>
            <span>{form.currency} {fmt(total)}</span>
          </div>
          <div className="flex justify-between items-center text-sm gap-2">
            <span className="text-slate-600">Amount Paid</span>
            <input className="input text-right py-1 px-2 w-24" type="number" min="0"
              value={form.amountPaid || 0} onChange={e => setForm({ ...form, amountPaid: +e.target.value })} />
          </div>
          <div className="border-t-2 border-blue-600 pt-2 flex justify-between text-lg font-bold text-blue-600">
            <span>Balance Due</span>
            <span>{form.currency} {fmt(balanceDue)}</span>
          </div>
        </div>
      </div>
    </>
  );
}