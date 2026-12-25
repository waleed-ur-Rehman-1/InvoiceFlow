import { useEffect, useState } from "react";
import api from "../api/client.js";
import SEO from "../components/SEO.jsx";
import toast from "react-hot-toast";

export default function TemplateGenerator() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ctx, setCtx] = useState({
    client_name: "John", business_name: "Acme", invoice_number: "INV-001",
    invoice_amount: "$100", outstanding_amount: "$100",
    due_date: new Date().toDateString(), days_overdue: 5, payment_link: ""
  });

  useEffect(() => {
    api.get("/templates")
      .then(r => { setTemplates(r.data); setError(null); })
      .catch(err => {
        setError(err.response?.data?.error || err.message);
        console.error(err);
      })
      .finally(() => setLoading(false));
  }, []);

  const preview = (content) =>
    content.replace(/\{\{(\w+)\}\}/g, (_, k) => ctx[k] ?? "");

  return (
    <>
      <SEO title="Payment Reminder Templates – 15 Ready-to-Use Formats"
        description="Copy reusable payment reminder templates for friendly, overdue, urgent, and final notices."
        canonical="http://localhost:5173/template-generator" />
      <div className="container-app py-10">
        <div className="card">
          <h1 className="text-3xl font-bold mb-1">Payment Reminder Templates</h1>
          <p className="text-slate-500 mb-6">Fill in the placeholders once — every template updates live.</p>

          <div className="grid grid-cols-4 gap-4">
            {Object.keys(ctx).map(k => (
              <div key={k}>
                <label className="label">{k}</label>
                <input className="input" value={ctx[k]} onChange={e => setCtx({ ...ctx, [k]: e.target.value })} />
              </div>
            ))}
          </div>
        </div>

        {loading && <div className="card mt-4 text-slate-500">Loading templates…</div>}

        {error && (
          <div className="card mt-4 border-red-200 bg-red-50 text-red-700">
            <b>Could not load templates:</b> {error}
            <div className="text-xs mt-2 text-red-600">
              Check the server is running on <code>http://localhost:4000</code> and{" "}
              <code>GET /api/templates</code> works (open it in a new tab).
            </div>
          </div>
        )}

        {templates.map((t, i) => (
          <div className="card mt-3" key={i}>
            <div className="flex items-center justify-between mb-2">
              <div>
                <b>{t.name}</b>{" "}
                <span className="badge badge-blue">{t.category}</span>
              </div>
              <button className="btn-secondary text-xs"
                onClick={() => { navigator.clipboard.writeText(preview(t.content)); toast.success("Copied"); }}>
                Copy
              </button>
            </div>
            <pre className="whitespace-pre-wrap text-sm text-slate-700">{preview(t.content)}</pre>
          </div>
        ))}
      </div>
    </>
  );
}