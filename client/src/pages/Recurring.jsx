import { useEffect, useState } from "react";
import api from "../api/client.js";
import toast from "react-hot-toast";
import { Plus, Play, Pause, Trash2 } from "lucide-react";

const FREQ = ["daily", "weekly", "monthly", "quarterly", "yearly"];

export default function Recurring() {
  const [items, setItems] = useState([]);
  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    client: { name: "", email: "" },
    lines: [{ description: "Monthly retainer", quantity: 1, unitPrice: 500 }],
    currency: "USD",
    taxRate: 0,
    frequency: "monthly",
    interval: 1,
    nextRunAt: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    paymentTermsDays: 14
  });

  const load = () => api.get("/recurring").then(r => setItems(r.data));
  useEffect(() => {
    load();
    api.get("/clients").then(r => setClients(r.data)).catch(() => {});
  }, []);

  const setLine = (i, k, v) => {
    const lines = [...form.lines];
    lines[i] = { ...lines[i], [k]: v };
    setForm({ ...form, lines });
  };

  const submit = async () => {
    try {
      await api.post("/recurring", form);
      toast.success("Recurring invoice created");
      setShowForm(false);
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || "Failed");
    }
  };

  const toggle = async (id) => { await api.post(`/recurring/${id}/toggle`); load(); };
  const remove = async (id) => {
    if (!confirm("Delete this recurring invoice?")) return;
    await api.delete(`/recurring/${id}`); load();
  };

  return (
    <div className="container-app py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Recurring Invoices</h1>
          <p className="text-slate-500">Auto-generate invoices on a schedule — Pro only</p>
        </div>
        <button className="btn" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-1" /> New recurring
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-3">Create recurring invoice</h2>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="label">Name</label>
              <input className="input" placeholder="Retainer — Acme" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className="label">Client name</label>
              <input className="input" value={form.client.name}
                onChange={e => setForm({ ...form, client: { ...form.client, name: e.target.value } })} /></div>
            <div><label className="label">Client email</label>
              <input className="input" value={form.client.email}
                onChange={e => setForm({ ...form, client: { ...form.client, email: e.target.value } })} /></div>
          </div>

          <h3 className="mt-4 font-semibold">Line items</h3>
          {form.lines.map((l, i) => (
            <div className="grid grid-cols-12 gap-2 mt-2" key={i}>
              <div className="col-span-6"><input className="input" placeholder="Description"
                value={l.description} onChange={e => setLine(i, "description", e.target.value)} /></div>
              <div className="col-span-3"><input className="input" type="number"
                value={l.quantity} onChange={e => setLine(i, "quantity", +e.target.value)} /></div>
              <div className="col-span-3"><input className="input" type="number"
                value={l.unitPrice} onChange={e => setLine(i, "unitPrice", +e.target.value)} /></div>
            </div>
          ))}

          <div className="grid grid-cols-5 gap-4 mt-4">
            <div><label className="label">Frequency</label>
              <select className="input" value={form.frequency}
                onChange={e => setForm({ ...form, frequency: e.target.value })}>
                {FREQ.map(f => <option key={f}>{f}</option>)}
              </select></div>
            <div><label className="label">Every N</label>
              <input className="input" type="number" min="1" value={form.interval}
                onChange={e => setForm({ ...form, interval: +e.target.value })} /></div>
            <div><label className="label">First run</label>
              <input className="input" type="date" value={form.nextRunAt}
                onChange={e => setForm({ ...form, nextRunAt: e.target.value })} /></div>
            <div><label className="label">Tax %</label>
              <input className="input" type="number" value={form.taxRate}
                onChange={e => setForm({ ...form, taxRate: +e.target.value })} /></div>
            <div><label className="label">Payment terms (days)</label>
              <input className="input" type="number" value={form.paymentTermsDays}
                onChange={e => setForm({ ...form, paymentTermsDays: +e.target.value })} /></div>
          </div>

          <div className="flex gap-2 mt-4">
            <button className="btn" onClick={submit}>Create</button>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="card">
        <table className="w-full">
          <thead>
            <tr>
              <th>Name</th><th>Client</th><th>Frequency</th>
              <th>Next run</th><th>Generated</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {items.map(rec => (
              <tr key={rec._id}>
                <td className="font-medium">{rec.name || "—"}</td>
                <td>{rec.client?.name}</td>
                <td>{rec.interval} × {rec.frequency}</td>
                <td>{new Date(rec.nextRunAt).toLocaleDateString()}</td>
                <td>{rec.invoicesGenerated || 0}</td>
                <td>
                  <span className={`badge ${rec.active ? "badge-green" : "badge-slate"}`}>
                    {rec.active ? "Active" : "Paused"}
                  </span>
                </td>
                <td>
                  <button className="btn-ghost" onClick={() => toggle(rec._id)}>
                    {rec.active ? <Pause className="h-4 w-4"/> : <Play className="h-4 w-4"/>}
                  </button>
                  <button className="btn-ghost text-red-600" onClick={() => remove(rec._id)}>
                    <Trash2 className="h-4 w-4"/>
                  </button>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr><td colSpan="7" className="text-center text-slate-500 py-8">
                No recurring invoices yet.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}