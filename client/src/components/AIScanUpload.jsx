import { useState, useRef } from "react";
import {
  Upload, Loader2, Sparkles, CheckCircle2, X, RotateCcw, ScanLine
} from "lucide-react";
import api from "../api/client.js";
import toast from "react-hot-toast";

export default function AIScanUpload({ onApply, onUndo, canUndo = false }) {
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [progressText, setProgressText] = useState("Reading your invoice…");
  const inputRef = useRef(null);

  const scan = async (file) => {
    if (!file) return;
    setError(null);
    setBusy(true);
    setProgressText(
      file.name.toLowerCase().endsWith(".pdf")
        ? "Reading PDF…"
        : /\.(png|jpe?g|webp)$/i.test(file.name)
          ? "Vision AI reading image…"
          : "Reading document…"
    );

    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await api.post("/scan-invoice", fd);
      setResult(data);
      if (onApply) onApply(data.data, data.meta);
      const n = data.meta?.fieldsRecognized ?? 0;
      toast.success(`AI recognized ${n} field${n === 1 ? "" : "s"}`);
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Scan failed";
      const hint = err.response?.data?.hint;
      setError(hint ? `${msg} — ${hint}` : msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) scan(file);
  };

  if (result) {
    return (
      <VIPPanel
        data={result.data}
        meta={result.meta}
        onDismiss={() => setResult(null)}
        onUndo={() => {
          if (onUndo) onUndo();
          setResult(null);
        }}
        onScanAnother={() => {
          setResult(null);
          inputRef.current?.click();
        }}
      />
    );
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={`relative rounded-xl border-2 border-dashed p-5 transition ${
        dragging
          ? "border-blue-500 bg-blue-50"
          : "border-slate-300 bg-gradient-to-br from-blue-50 via-white to-purple-50 hover:border-blue-400"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
        className="hidden"
        onChange={(e) => scan(e.target.files?.[0])}
      />
      {busy ? (
        <div className="flex items-center gap-3 py-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-white">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">{progressText}</div>
            <div className="text-xs text-slate-500">
              AI is identifying invoice number, dates, client, items, and totals…
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-[200px]">
            <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
              AI Invoice Scanner
              <span className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-[10px] font-bold px-2 py-0.5">VIP</span>
            </div>
            <div className="text-xs text-slate-600 mt-0.5">
              Upload a PDF, Word doc, or image — AI fills the form automatically.
            </div>
            {error && (
              <div className="mt-1 text-xs text-red-600 bg-red-50 border border-red-200 rounded px-2 py-1">
                {error}
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="h-4 w-4 mr-1" /> Choose file
          </button>
          {canUndo && onUndo && (
            <button type="button" className="btn-secondary text-xs" onClick={onUndo}>
              <RotateCcw className="h-3.5 w-3.5 mr-1" /> Undo last scan
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function VIPPanel({ data, meta, onDismiss, onUndo, onScanAnother }) {
  const rows = [
    ["Invoice #", data.invoiceNumber],
    ["Issue Date", data.issueDate],
    ["Due Date", data.dueDate],
    ["Payment Terms", data.paymentTerms],
    ["PO Number", data.poNumber],
    ["Currency", data.currency],
    ["From (Business)", data.business?.name],
    ["Business Email", data.business?.email],
    ["Business Phone", data.business?.phone],
    ["Business Address", data.business?.address],
    ["Business Tax ID", data.business?.taxId],
    ["Bill To (Client)", data.client?.name],
    ["Client Email", data.client?.email],
    ["Client Address", data.client?.address],
    ["Client Tax ID", data.client?.taxId],
    ["Line Items", data.lines?.length ? `${data.lines.length} item${data.lines.length === 1 ? "" : "s"}` : ""],
    ["Subtotal", data._extractedSubtotal != null ? `${data.currency} ${Number(data._extractedSubtotal).toFixed(2)}` : ""],
    ["Tax Rate", data.taxRate ? `${data.taxRate}%` : ""],
    ["Discount", data.discount ? `${data.currency} ${Number(data.discount).toFixed(2)}` : ""],
    ["Shipping", data.shipping ? `${data.currency} ${Number(data.shipping).toFixed(2)}` : ""],
    ["Balance Due", data._extractedTotal != null ? `${data.currency} ${Number(data._extractedTotal).toFixed(2)}` : ""],
    ["Notes", data.notes],
    ["Terms", data.terms],
    ["Bank Details", data.bankDetails],
    ["Payment Link", data.paymentLink]
  ].filter(([, v]) => v != null && String(v).trim() !== "");

  const methodLabel =
    {
      "gemini-vision": "Gemini Vision",
      "gemini-text": "Gemini Text AI",
      "regex": "Pattern recognition (no AI)"
    }[meta?.method] || meta?.method || "AI";

  const modelInfo = meta?.model ? ` · ${meta.model}` : "";

  // ✅ THIS is the line that was missing in your file
  const confidence =
    data?.confidence?.overall != null
      ? Math.round(data.confidence.overall * 100)
      : null;

  return (
    <div className="rounded-xl border-2 border-blue-500 bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4 shadow-lg">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900">AI-RECOGNIZED DATA</span>
              <span className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-[10px] font-bold px-2 py-0.5">VIP</span>
              {confidence != null && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    confidence >= 80
                      ? "bg-green-100 text-green-700"
                      : confidence >= 50
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                  }`}
                >
                  {confidence}% confidence
                </span>
              )}
            </div>
            <div className="text-xs text-slate-600 mt-0.5">
              {rows.length} fields recognized · {methodLabel}
              {modelInfo} · {meta?.processingMs ?? 0}ms
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-slate-500 hover:text-slate-900 p-1"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-0.5 max-h-72 overflow-y-auto bg-white rounded-lg p-3 border border-blue-200">
        {rows.map(([label, value], i) => (
          <div
            key={i}
            className="flex items-start gap-2 py-1 text-xs border-b border-slate-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-green-600 mt-0.5" />
            <span className="text-slate-500 min-w-[110px] font-medium shrink-0">
              {label}
            </span>
            <span className="text-slate-900 font-medium break-words">
              {String(value)}
            </span>
          </div>
        ))}
        {!rows.length && (
          <div className="col-span-2 text-center py-4 text-slate-500 text-xs">
            No fields recognized — try a clearer image or check the file content.
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-600">
          ✓ Auto-applied to the form below — review and edit before saving.
        </span>
        <div className="flex gap-2">
          <button type="button" onClick={onScanAnother} className="btn-secondary text-xs">
            <ScanLine className="h-3.5 w-3.5 mr-1" /> Scan another
          </button>
          <button type="button" onClick={onUndo} className="btn-ghost text-xs">
            <RotateCcw className="h-3.5 w-3.5 mr-1" /> Undo
          </button>
          <button type="button" onClick={onDismiss} className="btn-secondary text-xs">
            Keep data
          </button>
        </div>
      </div>
    </div>
  );
}