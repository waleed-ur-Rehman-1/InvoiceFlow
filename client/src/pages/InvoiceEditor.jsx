import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/client.js";
import SEO from "../components/SEO.jsx";
import InvoiceForm, { computeTotals } from "../components/InvoiceForm.jsx";
import InvoicePreview from "../components/InvoicePreview.jsx";
import AIScanUpload from "../components/AIScanUpload.jsx";
import { mergeExtracted } from "../utils/mergeExtracted.js";
import toast from "react-hot-toast";
import {
  Loader2, Download, Send, CheckCircle2, Trash2, Eye, EyeOff
} from "lucide-react";

const EMPTY = {
  invoiceNumber: "INV-12",
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
  paymentTerms: "Net 14",
  poNumber: "",
  currency: "USD",
  language: "en",
  template: "zoho-standard",
  themeColor: "#008060",
  fontColor: "#111827",
  labels: { invoice: "INVOICE", from: "From", billTo: "Bill To", shipTo: "Ship To" },
  business: { name: "", address: "", email: "", phone: "", logoUrl: "", brandColor: "#008060" },
  client: { name: "", email: "", address: "", taxId: "" },
  shipTo: { name: "", address: "" },
  lines: [{ description: "", quantity: 1, unitPrice: 0, taxRate: null }],
  discount: 0,
  taxRate: 0,
  taxLabel: "Tax",
  shipping: 0,
  amountPaid: 0,
  notes: "",
  terms: "",
  paymentInstructions: "",
  bankDetails: "",
  paymentLink: ""
};

function normalize(inv) {
  return {
    ...EMPTY,
    ...inv,
    issueDate: inv.issueDate ? new Date(inv.issueDate).toISOString().slice(0, 10) : EMPTY.issueDate,
    dueDate: inv.dueDate ? new Date(inv.dueDate).toISOString().slice(0, 10) : EMPTY.dueDate,
    business: { ...EMPTY.business, ...(inv.business || {}) },
    client: { ...EMPTY.client, ...(inv.client || {}) },
    shipTo: { ...EMPTY.shipTo, ...(inv.shipTo || {}) },
    labels: { ...EMPTY.labels, ...(inv.labels || {}) },
    lines: inv.lines?.length ? inv.lines : EMPTY.lines
  };
}

export default function InvoiceEditor() {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("draft");
  const [loading, setLoading] = useState(!!id);
  const [busy, setBusy] = useState(null);
  const [showPreview, setShowPreview] = useState(true);
  const [aiSnapshot, setAiSnapshot] = useState(null);
  const formRef = useRef(null);

  useEffect(() => {
    if (id) {
      setLoading(true);
      api.get(`/invoices/${id}`)
        .then(r => {
          setForm(normalize(r.data));
          setStatus(r.data.status || "draft");
        })
        .catch(() => {
          toast.error("Could not load invoice");
          nav("/invoices");
        })
        .finally(() => setLoading(false));
    } else {
      api.get("/profile")
        .then(r => {
          const b = r.data?.business || {};
          setForm(f => ({
            ...f,
            currency: b.defaultCurrency || f.currency,
            themeColor: b.brandColor || f.themeColor,
            business: { ...f.business, ...b }
          }));
        })
        .catch(() => {});
    }
  }, [id, nav]);

  const applyExtracted = (data) => {
    setAiSnapshot(form);
    setForm(prev => mergeExtracted(prev, data));
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const undoExtracted = () => {
    if (aiSnapshot) {
      setForm(aiSnapshot);
      setAiSnapshot(null);
      toast.success("Reverted");
    }
  };

  const save = async () => {
    setBusy("save");
    try {
      if (id) {
        await api.put(`/invoices/${id}`, form);
        toast.success("Saved");
      } else {
        const { data } = await api.post("/invoices", form);
        toast.success("Invoice created");
        nav(`/invoices/${data._id}`, { replace: true });
      }
    } catch (err) {
      toast.error("Save failed: " + (err.response?.data?.error || err.message));
    } finally { setBusy(null); }
  };

  const downloadPdf = async () => {
    setBusy("download");
    try {
      const res = await api.post("/public/invoices/generate", form, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${form.invoiceNumber || "draft"}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error("Download failed: " + (err.response?.data?.error || err.message));
    } finally { setBusy(null); }
  };

  const sendReminder = async () => {
    if (!id) { toast.error("Save first"); return; }
    if (!form.client.email) { toast.error("Add client email"); return; }
    setBusy("remind");
    try {
      const { balanceDue } = computeTotals(form);
      const daysOverdue = Math.max(0, Math.floor((Date.now() - new Date(form.dueDate)) / 86400000));
      const { data: { subject, body } } = await api.post("/reminders/generate", {
        clientName: form.client.name, businessName: form.business.name,
        invoiceNumber: form.invoiceNumber, outstandingAmount: balanceDue,
        dueDate: form.dueDate, daysOverdue, currency: form.currency, tone: "professional"
      });
      await api.post("/reminders/send", {
        to: form.client.email, subject, body, invoiceId: id, type: "manual"
      });
      toast.success("Reminder sent");
    } catch (err) {
      toast.error("Send failed: " + (err.response?.data?.error || err.message));
    } finally { setBusy(null); }
  };

  const markPaid = async () => {
    if (!id) return;
    setBusy("paid");
    try {
      await api.post(`/invoices/${id}/mark-paid`);
      toast.success("Marked as paid");
      const r = await api.get(`/invoices/${id}`);
      setForm(normalize(r.data));
      setStatus(r.data.status);
    } catch (err) {
      toast.error("Failed: " + (err.response?.data?.error || err.message));
    } finally { setBusy(null); }
  };

  const remove = async () => {
    if (!id) return;
    if (!confirm("Delete this invoice?")) return;
    try {
      await api.delete(`/invoices/${id}`);
      toast.success("Deleted");
      nav("/invoices");
    } catch (err) {
      toast.error("Delete failed: " + (err.response?.data?.error || err.message));
    }
  };

  if (loading) {
    return (
      <div className="container-app py-8">
        <div className="card flex items-center justify-center py-12 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading invoice…
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO title={`${id ? "Edit" : "New"} Invoice — InvoiceFlow`} />

      <div className="container-app py-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {id ? "Edit Invoice" : "New Invoice"}
            </h1>
            <div className="text-sm text-slate-500 mt-1">
              Status: <span className="badge badge-blue">{status}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn-secondary text-xs" onClick={() => setShowPreview(!showPreview)}>
              {showPreview
                ? <><EyeOff className="h-4 w-4 mr-1" /> Hide preview</>
                : <><Eye className="h-4 w-4 mr-1" /> Show preview</>}
            </button>
            <button className="btn-ghost" onClick={() => nav("/invoices")}>← Back</button>
          </div>
        </div>

        {/* AI Scanner */}
        <div className="mb-6">
          <AIScanUpload
            onApply={applyExtracted}
            onUndo={undoExtracted}
            canUndo={!!aiSnapshot}
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
          <div className="card" ref={formRef}>
            <InvoiceForm form={form} setForm={setForm} />

            <div className="flex flex-wrap justify-between gap-3 mt-6 pt-6 border-t border-slate-200">
              <div className="flex flex-wrap gap-2">
                {id && (
                  <button
                    className="btn-secondary text-green-700 border-green-300"
                    onClick={markPaid}
                    disabled={!!busy}
                  >
                    {busy === "paid"
                      ? <Loader2 className="h-4 w-4 animate-spin" />
                      : <><CheckCircle2 className="h-4 w-4 mr-1" /> Mark paid</>}
                  </button>
                )}
                {id && (
                  <button className="btn-secondary" onClick={sendReminder} disabled={!!busy}>
                    {busy === "remind"
                      ? <Loader2 className="h-4 w-4 animate-spin" />
                      : <><Send className="h-4 w-4 mr-1" /> Send reminder</>}
                  </button>
                )}
                {id && (
                  <button className="btn-ghost text-red-600" onClick={remove} disabled={!!busy}>
                    <Trash2 className="h-4 w-4 mr-1" /> Delete
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <button className="btn-secondary" onClick={downloadPdf} disabled={!!busy}>
                  {busy === "download"
                    ? <Loader2 className="h-4 w-4 animate-spin" />
                    : <><Download className="h-4 w-4 mr-1" /> Download PDF</>}
                </button>
                <button className="btn" onClick={save} disabled={!!busy}>
                  {busy === "save"
                    ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</>
                    : "Save"}
                </button>
              </div>
            </div>
          </div>

          {showPreview && (
            <div className="xl:sticky xl:top-24">
              <div className="text-xs text-slate-500 mb-2">Live Preview (white paper)</div>
              <div className="overflow-x-auto">
                <InvoicePreview form={form} />
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}