import { useEffect, useState } from "react";
import api from "../api/client.js";
import { ChevronDown } from "lucide-react";
import SEO from "../components/SEO.jsx";

export default function FAQ() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(null);

  useEffect(() => { api.get("/faqs").then(r => setItems(r.data)); }, []);

  return (
    <>
      <SEO title="FAQ — InvoiceFlow" description="Frequently asked questions about InvoiceFlow: pricing, billing, security, refunds, and how the free tools work." canonical="http://localhost:5173/faq" />
      <div className="container-app py-16 max-w-3xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight">Frequently asked questions</h1>
          <p className="mt-3 text-lg text-slate-600">Everything about pricing, billing, security, and how the tools work.</p>
        </div>
        <div className="space-y-3">
          {items.map(f => (
            <div key={f._id} className="rounded-xl border border-slate-200 bg-white">
              <button onClick={() => setOpen(open === f._id ? null : f._id)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left">
                <span className="font-semibold text-slate-900">{f.question}</span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${open === f._id ? "rotate-180" : ""}`} />
              </button>
              {open === f._id && (
                <div className="border-t border-slate-100 px-5 py-4 text-slate-700 leading-relaxed">{f.answer}</div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-12 text-center text-sm text-slate-500">
          Still have questions? Email <a href="mailto:support@invoiceflow.app" className="text-blue-600 hover:underline">support@invoiceflow.app</a>
        </div>
      </div>
    </>
  );
}