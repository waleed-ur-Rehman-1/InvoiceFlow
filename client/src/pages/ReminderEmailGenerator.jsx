import { useState } from "react";
import api from "../api/client.js";
import SEO from "../components/SEO.jsx";
import toast from "react-hot-toast";

export default function ReminderEmailGenerator() {
  const [form, setForm] = useState({
    clientName: "", businessName: "", invoiceNumber: "",
    outstandingAmount: 0, dueDate: "", daysOverdue: 0,
    currency: "USD", tone: "professional"
  });
  const [out, setOut] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const { data } = await api.post("/reminders/generate", form);
      setOut(data);
      toast.success("Email generated");
    } catch (err) {
      toast.error("Failed: " + (err.response?.data?.error || err.message));
      console.error(err);
    } finally { setLoading(false); }
  };

  const copy = (text) => { navigator.clipboard.writeText(text); toast.success("Copied"); };

  return (
    <>
      <SEO title="Payment Reminder Email Generator – Free Tool"
        description="Generate professional payment reminder emails in seconds. Choose tone, invoice details, and copy the result."
        canonical="http://localhost:5173/reminder-email" />
      <div className="container-app py-10">
        <div className="card">
          <h1 className="text-3xl font-bold mb-1">Payment Reminder Email Generator</h1>
          <p className="text-slate-500 mb-6">Fill in the invoice details and choose a tone.</p>

          <div className="grid grid-cols-3 gap-4">
            <div><label className="label">Client name</label><input className="input" value={form.clientName} onChange={e => setForm({ ...form, clientName: e.target.value })} /></div>
            <div><label className="label">Business name</label><input className="input" value={form.businessName} onChange={e => setForm({ ...form, businessName: e.target.value })} /></div>
            <div><label className="label">Invoice #</label><input className="input" value={form.invoiceNumber} onChange={e => setForm({ ...form, invoiceNumber: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-2">
            <div><label className="label">Outstanding</label><input className="input" type="number" value={form.outstandingAmount} onChange={e => setForm({ ...form, outstandingAmount: +e.target.value })} /></div>
            <div><label className="label">Due date</label><input className="input" type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></div>
            <div><label className="label">Days overdue</label><input className="input" type="number" value={form.daysOverdue} onChange={e => setForm({ ...form, daysOverdue: +e.target.value })} /></div>
            <div><label className="label">Tone</label>
              <select className="input" value={form.tone} onChange={e => setForm({ ...form, tone: e.target.value })}>
                {["friendly","polite","professional","formal","firm","urgent","final"].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <button className="btn mt-4" onClick={generate} disabled={loading}>
            {loading ? "Generating…" : "Generate email"}
          </button>

          {out && (
            <div className="card mt-6 bg-slate-50">
              <div className="mb-4">
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Subject</div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{out.subject}</span>
                  <button className="btn-secondary text-xs py-1 px-2" onClick={() => copy(out.subject)}>Copy</button>
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Body</div>
                <pre className="whitespace-pre-wrap rounded-lg bg-white p-4 border border-slate-200 text-sm">{out.body}</pre>
                <button className="btn-secondary mt-2" onClick={() => copy(out.body)}>Copy body</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}