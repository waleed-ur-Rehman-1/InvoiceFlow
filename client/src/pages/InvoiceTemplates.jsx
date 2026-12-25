import { Link } from "react-router-dom";
import SEO from "../components/SEO.jsx";
import { INVOICE_TEMPLATES } from "../data/invoiceTemplates.js";
import { FileText, ArrowUpRight, Sparkles } from "lucide-react";

export default function InvoiceTemplates() {
  return (
    <>
      <SEO
        title="Free Invoice Templates — 18+ Designs (Word, Excel, PDF style)"
        description="Choose from 18+ free invoice templates: Simple, Modern, Classic, Spreadsheet, Proforma, Freelance, Construction, Medical, Hotel, and more. Customize colors, logo, and currency."
        canonical="http://localhost:5173/invoice-templates"
      />
      <div className="container-app py-12">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="badge badge-blue mb-4"><Sparkles className="h-3 w-3 mr-1"/> 18+ Templates</span>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
            Wow your customers with free invoice templates
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            White-background A4 templates with customizable accent colors, font colors, logos, labels, and multi-currency support (USD, INR, PKR, AED, SAR, EUR, GBP & more).
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/invoice-generator" className="btn">Use Invoice Generator →</Link>
            <Link to="/register" className="btn-secondary">Save to account</Link>
          </div>
        </div>

        {/* Feature strip from Zoho paragraph */}
        <div className="grid gap-6 md:grid-cols-3 mb-12">
          <div className="card">
            <h3 className="font-bold text-slate-900 mb-1">Fine-tune to match your brand</h3>
            <p className="text-sm text-slate-600">Add your logo & signature, custom font colors, edit labels, and include bank details.</p>
          </div>
          <div className="card">
            <h3 className="font-bold text-slate-900 mb-1">Speak your customer's language</h3>
            <p className="text-sm text-slate-600">Send invoices in English, Urdu, Arabic, French, Spanish, or Hindi.</p>
          </div>
          <div className="card">
            <h3 className="font-bold text-slate-900 mb-1">Tax-compliant invoices</h3>
            <p className="text-sm text-slate-600">Global tax or per-line tax with automatic recalculation.</p>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {INVOICE_TEMPLATES.map(t => (
            <div key={t.id} className="card hover:shadow-lg transition group">
              {/* Mini white paper preview */}
              <div className="h-44 bg-white border border-slate-200 rounded-lg mb-3 p-3 flex flex-col overflow-hidden">
                <div className="h-5 rounded mb-2" style={{ background: t.accent }} />
                <div className="text-[9px] font-bold text-slate-800">INVOICE</div>
                <div className="h-1 bg-slate-200 rounded w-1/2 my-1" />
                <div className="h-1 bg-slate-200 rounded w-2/3 mb-2" />
                <div className="border-t border-slate-200 pt-1 space-y-1">
                  <div className="flex gap-1"><div className="h-1 bg-slate-300 flex-1"/><div className="h-1 bg-slate-300 w-6"/></div>
                  <div className="flex gap-1"><div className="h-1 bg-slate-300 flex-1"/><div className="h-1 bg-slate-300 w-6"/></div>
                  <div className="flex gap-1"><div className="h-1 bg-slate-300 flex-1"/><div className="h-1 bg-slate-300 w-6"/></div>
                </div>
                <div className="mt-auto flex justify-end">
                  <div className="h-4 w-16 rounded" style={{ background: t.accent, opacity: 0.85 }} />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">{t.name}</h3>
                <span className="badge badge-slate">{t.category}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1 mb-3">{t.desc}</p>
              <Link to={`/invoice-generator?template=${t.id}`}
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline">
                Use template <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}