import { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import SEO, { SCHEMA } from "../components/SEO.jsx";
import InvoiceForm, { computeTotals, fmt } from "../components/InvoiceForm.jsx";
import InvoicePreview from "../components/InvoicePreview.jsx";
import AIScanUpload from "../components/AIScanUpload.jsx";
import { mergeExtracted } from "../utils/mergeExtracted.js";
import toast from "react-hot-toast";
import {
  Loader2, Download, Send, Save, Eye, EyeOff, Sparkles, Zap, Shield,
  Globe, LayoutGrid, CheckCircle2, Clock, Mail, ArrowRight,
  FileText, HelpCircle, ChevronDown, Star
} from "lucide-react";

const FAQS = [
  {
    q: "Is this AI invoice generator really free?",
    a: "Yes. Create, customize, and download unlimited invoice PDFs free — no signup required. Upgrade to Pro only if you want saved invoices, automated reminders, and recurring billing."
  },
  {
    q: "How does the AI invoice scanner work?",
    a: "Upload a PDF, Word document, or image of any invoice. AI extracts the invoice number, dates, client details, line items, totals, and currency — then auto-fills the form. Review, edit, and download the PDF."
  },
  {
    q: "Which currencies are supported?",
    a: "All major currencies including USD, EUR, GBP, INR, PKR, AED, SAR, CAD, AUD, JPY, CNY, BDT, SGD, CHF, TRY, ZAR, BRL, and MXN. Change the currency per invoice."
  },
  {
    q: "Can I customize the invoice design?",
    a: "Yes. Choose from 18+ templates, upload your logo (up to 1MB), set your brand color, adjust font colors, edit invoice labels, and add notes, terms, bank details, and payment links."
  },
  {
    q: "What is the difference between an invoice and a receipt?",
    a: "An invoice requests payment. A receipt confirms payment was received. Use InvoiceFlow to send invoices, then issue a receipt once the client pays."
  },
  {
    q: "Are my invoices secure?",
    a: "Yes. All traffic is TLS encrypted, passwords use bcrypt hashing, and every workspace is isolated — users can never see each other's data. Payments via Stripe; we never see your card details."
  },
  {
    q: "Do I need an account to use it?",
    a: "No. The invoice generator, AI scanner, PDF download, and reminder email generator work without signing up. Create a free account only when you want to save invoices, manage clients, and send automated reminders."
  }
];

const EMPTY_FORM = {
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
  notes: "It was great doing business with you.",
  terms: "Please make the payment by the due date.",
  paymentInstructions: "",
  bankDetails: "",
  paymentLink: ""
};

export default function InvoiceGenerator() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(null);
  const [savedId, setSavedId] = useState(null);
  const [showPreview, setShowPreview] = useState(true);
  const [aiSnapshot, setAiSnapshot] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);
  const formRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    api.get("/profile").then(r => {
      const b = r.data?.business;
      if (!b) return;
      setForm(f => ({
        ...f,
        currency: b.defaultCurrency || f.currency,
        themeColor: b.brandColor || f.themeColor,
        business: {
          name: b.name || "",
          email: b.email || "",
          phone: b.phone || "",
          address: b.address || "",
          logoUrl: b.logoUrl || "",
          brandColor: b.brandColor || f.themeColor
        }
      }));
    }).catch(() => {});
  }, [user]);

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

  const downloadPdf = async () => {
    setBusy("download");
    try {
      const payload = { ...form, business: { ...form.business, brandColor: form.themeColor } };
      const res = await api.post("/public/invoices/generate", payload, { responseType: "blob" });
      const ct = res.headers["content-type"] || "";
      if (!ct.includes("pdf")) {
        const txt = await res.data.text();
        throw new Error("Server returned: " + txt.slice(0, 200));
      }
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${form.invoiceNumber || "draft"}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Invoice PDF downloaded");
    } catch (err) {
      toast.error("Download failed: " + (err.response?.data?.error || err.message));
    } finally { setBusy(null); }
  };

  const saveOnly = async () => {
    if (!user) { toast.error("Create a free account to save invoices"); nav("/register"); return; }
    setBusy("save");
    try {
      const payload = { ...form, business: { ...form.business, brandColor: form.themeColor } };
      if (savedId) {
        await api.put(`/invoices/${savedId}`, payload);
        toast.success("Invoice updated");
      } else {
        const { data } = await api.post("/invoices", payload);
        setSavedId(data._id);
        toast.success("Invoice saved");
      }
    } catch (err) {
      toast.error("Save failed: " + (err.response?.data?.error || err.message));
    } finally { setBusy(null); }
  };

  const saveAndSend = async () => {
    if (!user) { toast.error("Create a free account to send invoices"); nav("/register"); return; }
    if (!form.client.email) { toast.error("Add a client email first"); return; }
    setBusy("send");
    try {
      const payload = { ...form, business: { ...form.business, brandColor: form.themeColor } };
      let id = savedId;
      if (id) await api.put(`/invoices/${id}`, payload);
      else {
        const { data } = await api.post("/invoices", payload);
        id = data._id;
        setSavedId(id);
      }
      const { total } = computeTotals(form);
      try {
        await api.post("/reminders/send", {
          to: form.client.email,
          subject: `Invoice ${form.invoiceNumber} from ${form.business.name || "us"}`,
          body: `Hi ${form.client.name || "there"},\n\nPlease find your invoice ${form.invoiceNumber} for ${form.currency} ${fmt(total)}.\n\nDue: ${new Date(form.dueDate).toLocaleDateString()}\n\nThanks,\n${form.business.name || ""}`,
          invoiceId: id,
          type: "invoice_send"
        });
        toast.success("Invoice saved and sent");
      } catch {
        toast.success("Invoice saved (email send failed — check logs)");
      }
      nav(`/invoices/${id}`);
    } catch (err) {
      toast.error("Save failed: " + (err.response?.data?.error || err.message));
    } finally { setBusy(null); }
  };

  return (
    <>
      <SEO
        title="Free AI Invoice Generator — Create & Download PDF Invoices Online"
        description="Free AI invoice generator. Upload a PDF, Word, or image — AI extracts every field and fills the form. 18+ templates, multi-currency (USD, INR, PKR, EUR), live preview, PDF download. No signup required."
        keywords="invoice generator, free invoice, ai invoice scanner, invoice template, invoice maker, payment reminder, overdue invoice tracker, pdf invoice, invoice generator online, invoice software"
        canonical="/"
        jsonLds={[
          SCHEMA.organization(),
          SCHEMA.softwareApp(),
          SCHEMA.faqPage(FAQS),
          SCHEMA.howTo("How to make a free invoice online", [
            { name: "Enter business details", text: "Add your company name, address, email, phone, and optional logo." },
            { name: "Add invoice details", text: "Enter the invoice number, issue date, due date, and payment terms." },
            { name: "Add client info", text: "Fill in your customer's billing name, email, address, and tax ID." },
            { name: "List line items", text: "Add items with quantity, rate, and tax. Totals recalculate automatically." },
            { name: "Download PDF", text: "Review the live preview, then download a professional PDF invoice." }
          ]),
          SCHEMA.breadcrumb([
            { name: "Home", url: "/" }
          ])
        ]}
      />

      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white">
        <div className="absolute inset-0 opacity-30 pointer-events-none"
             style={{ backgroundImage: "radial-gradient(circle at 20% 20%, rgba(255,255,255,.4) 0, transparent 40%), radial-gradient(circle at 80% 60%, rgba(255,255,255,.3) 0, transparent 40%)" }} />
        <div className="container-app relative py-14 md:py-20 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur border border-white/20 px-4 py-1.5 text-sm font-medium mb-6">
            <Sparkles className="h-4 w-4 text-yellow-300" />
            NEW — AI Invoice Scanner
            <span className="bg-gradient-to-r from-yellow-400 to-orange-400 text-black text-[10px] font-extrabold px-2 py-0.5 rounded-full">VIP</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4">
            Free AI Invoice Generator
            <br />
            <span className="bg-gradient-to-r from-yellow-300 via-orange-300 to-pink-300 bg-clip-text text-transparent">
              Create · Customize · Get Paid
            </span>
          </h1>
          <p className="text-lg md:text-xl text-blue-100 max-w-2xl mx-auto mb-8">
            Upload a PDF, Word, or photo of any invoice — AI extracts every field and fills the form for you.
            Then customize 18+ templates and download a professional PDF in seconds. <strong>No signup required.</strong>
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            <a href="#generator" className="inline-flex items-center gap-2 rounded-lg bg-white text-blue-700 font-semibold px-6 py-3 shadow-lg hover:bg-blue-50 transition">
              <Sparkles className="h-4 w-4" /> Try AI scanner — free
            </a>
            <Link to="/register" className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 backdrop-blur text-white font-semibold px-6 py-3 hover:bg-white/20 transition">
              Save invoices free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-blue-100">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-green-300" /> No credit card</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-green-300" /> 18+ templates</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-green-300" /> Multi-currency</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-green-300" /> Free forever</span>
          </div>
        </div>
      </section>

      {/* ===== AI SCANNER HIGHLIGHT STRIP ===== */}
      <section className="container-app -mt-8 relative z-10">
        <div className="rounded-2xl border-2 border-purple-200 bg-gradient-to-r from-purple-50 via-white to-blue-50 p-6 shadow-xl">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg">
              <Sparkles className="h-7 w-7" />
            </div>
            <div className="flex-1 min-w-[240px]">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-extrabold text-slate-900 text-lg">AI Invoice Scanner</span>
                <span className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-[10px] font-extrabold px-2 py-0.5">VIP</span>
              </div>
              <p className="text-sm text-slate-600">
                Drop a PDF, Word doc, or image of any invoice. AI reads the invoice number, dates, client, line items, and totals in seconds — then auto-fills the entire form. Review, edit, and download.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="flex items-center gap-1 rounded-full bg-white border border-purple-200 px-3 py-1 text-purple-700 font-medium"><FileText className="h-3.5 w-3.5" /> PDF</span>
              <span className="flex items-center gap-1 rounded-full bg-white border border-purple-200 px-3 py-1 text-purple-700 font-medium"><FileText className="h-3.5 w-3.5" /> Word</span>
              <span className="flex items-center gap-1 rounded-full bg-white border border-purple-200 px-3 py-1 text-purple-700 font-medium"><FileText className="h-3.5 w-3.5" /> Image</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== GENERATOR ===== */}
      <section id="generator" className="container-app py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Create your invoice</h2>
            <p className="text-slate-500 text-sm">Free · No signup · Multi-currency · PDF download</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-secondary text-xs" onClick={() => setShowPreview(!showPreview)}>
              {showPreview ? <><EyeOff className="h-4 w-4 mr-1"/> Hide preview</> : <><Eye className="h-4 w-4 mr-1"/> Show preview</>}
            </button>
            {user && <Link to="/invoices" className="btn-secondary text-xs"><FileText className="h-3.5 w-3.5 mr-1"/> My invoices</Link>}
          </div>
        </div>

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

            <div className="flex flex-wrap justify-end gap-3 mt-6 pt-6 border-t border-slate-200">
              {user && (
                <button className="btn-secondary" onClick={saveOnly} disabled={!!busy}>
                  {busy === "save" ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Saving…</> : <><Save className="h-4 w-4 mr-1"/> {savedId ? "Update" : "Save"}</>}
                </button>
              )}
              <button className="btn" onClick={saveAndSend} disabled={!!busy}>
                {busy === "send" ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Sending…</> : <><Send className="h-4 w-4 mr-1"/> Save & Send</>}
              </button>
              <button className="btn-secondary" onClick={downloadPdf} disabled={!!busy}>
                {busy === "download" ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Generating…</> : <><Download className="h-4 w-4 mr-1"/> Download PDF</>}
              </button>
            </div>

            {!user && (
              <p className="text-xs text-slate-500 mt-4">
                Want to save invoices, manage clients, and send automated reminders?{" "}
                <Link to="/register" className="text-blue-600 hover:underline font-medium">Create a free account</Link>{" "}
                or <Link to="/login" className="text-blue-600 hover:underline font-medium">sign in</Link>.
              </p>
            )}
          </div>

          {showPreview && (
            <div className="xl:sticky xl:top-24">
              <div className="text-xs text-slate-500 mb-2 flex items-center justify-between">
                <span>Live Preview (A4 white paper)</span>
                <span>Template: {form.template} · {form.currency}</span>
              </div>
              <div className="overflow-x-auto">
                <InvoicePreview form={form} />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===== FEATURE HIGHLIGHTS ===== */}
      <section className="container-app py-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Everything you need to get paid faster</h2>
          <p className="text-slate-600">Free tools that actually work — no forced signup, no watermarks.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Sparkles, title: "AI invoice scanner", desc: "Upload PDF, Word, or image — AI extracts every field." },
            { icon: LayoutGrid, title: "18+ templates", desc: "Modern, classic, spreadsheet, proforma, and industry-specific designs." },
            { icon: Globe, title: "Multi-currency", desc: "USD, INR, PKR, EUR, GBP, AED, SAR and 12+ more." },
            { icon: Eye, title: "Live preview", desc: "See exactly what the PDF will look like as you type." },
            { icon: Download, title: "PDF download", desc: "Professional white-paper PDF, branded with your logo and colors." },
            { icon: Mail, title: "Payment reminders", desc: "Send polite, firm, or final-notice emails on autopilot." },
            { icon: Clock, title: "Overdue tracker", desc: "Aging buckets (1-30, 31-60, 61-90, 90+) with CSV export." },
            { icon: Shield, title: "Secure by default", desc: "TLS, bcrypt passwords, workspace isolation, Stripe payments." }
          ].map((f, i) => (
            <div key={i} className="card hover:shadow-lg transition group">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 mb-3 group-hover:bg-blue-100 transition">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">{f.title}</h3>
              <p className="text-sm text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== OTHER TOOLS ===== */}
      <section className="bg-slate-900 text-white py-16">
        <div className="container-app">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">More free tools</h2>
            <p className="text-slate-300">Everything you need to run a service business — free forever.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { to: "/invoice-templates", icon: LayoutGrid, title: "Invoice Templates", desc: "18+ templates — Simple, Modern, Classic, Spreadsheet, Proforma, Freelance, Medical, Hotel, and more." },
              { to: "/reminder-email", icon: Mail, title: "Reminder Email Generator", desc: "Professional payment reminder emails in any tone — friendly, firm, urgent, or final notice." },
              { to: "/template-generator", icon: Send, title: "Payment Reminder Templates", desc: "15 ready-to-use templates with placeholders for every collection stage." }
            ].map(t => (
              <Link key={t.to} to={t.to}
                className="rounded-xl border border-slate-800 bg-slate-800/50 p-6 hover:bg-slate-800 hover:-translate-y-0.5 transition group">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400 mb-4 group-hover:bg-blue-500/30 transition">
                  <t.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-white mb-2">{t.title}</h3>
                <p className="text-sm text-slate-300 mb-3">{t.desc}</p>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-blue-400 group-hover:text-blue-300">
                  Use it free <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== HOW TO ===== */}
      <section className="container-app py-16">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 mb-6 text-center">How to make an invoice</h2>
          <ol className="space-y-4">
            {[
              { n: 1, title: "Enter your business details", text: "Add your company name, address, email, phone, and optionally upload a logo." },
              { n: 2, title: "Add invoice details", text: "Fill in the invoice number, issue date, due date, and payment terms (Net 7, 14, 30, etc.)." },
              { n: 3, title: "Add your client", text: "Enter your customer's billing name, email, address, and tax ID (optional ship-to too)." },
              { n: 4, title: "List line items", text: "Add items or services with quantity, rate, and tax. Totals recalculate automatically." },
              { n: 5, title: "Review and download", text: "Check the live preview, then download a professional PDF. Or save & send it to your client." }
            ].map(s => (
              <li key={s.n} className="flex gap-4 p-4 rounded-lg border border-slate-200 bg-white">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white font-bold text-sm">
                  {s.n}
                </div>
                <div>
                  <div className="font-semibold text-slate-900">{s.title}</div>
                  <div className="text-sm text-slate-600">{s.text}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="container-app py-16 max-w-3xl">
        <h2 className="text-3xl font-bold text-slate-900 mb-6 text-center flex items-center justify-center gap-2">
          <HelpCircle className="h-6 w-6 text-blue-600" /> Invoice FAQ
        </h2>
        <div className="space-y-3">
          {FAQS.map((f, i) => (
            <div key={i} className="rounded-xl border border-slate-200 bg-white">
              <button
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
                aria-expanded={openFaq === i}>
                <span className="font-semibold text-slate-900">{f.q}</span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
              </button>
              {openFaq === i && (
                <div className="border-t border-slate-100 px-5 py-4 text-slate-700 leading-relaxed">
                  {f.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="container-app py-16">
        <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 text-white p-10 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-3">Ready to send your invoice?</h2>
          <p className="text-blue-100 mb-6 max-w-xl mx-auto">
            Join thousands of freelancers and small businesses using InvoiceFlow to bill faster and get paid sooner.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="#generator" className="inline-flex items-center gap-2 rounded-lg bg-white text-blue-700 font-semibold px-6 py-3 shadow-lg hover:bg-blue-50 transition">
              <Zap className="h-4 w-4" /> Create invoice now
            </a>
            <Link to="/register" className="inline-flex items-center gap-2 rounded-lg border border-white/40 bg-white/10 backdrop-blur text-white font-semibold px-6 py-3 hover:bg-white/20 transition">
              Create free account <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}