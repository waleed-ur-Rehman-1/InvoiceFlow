import { useEffect, useState } from "react";
import api from "../api/client.js";
import toast from "react-hot-toast";
import { CURRENCIES } from "../data/currencies.js";
import { INVOICE_TEMPLATES } from "../data/invoiceTemplates.js";
import { Plus, Trash2 } from "lucide-react";

export default function Clients() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", company: "", address: "", taxId: "",
    currency: "USD", language: "en", defaultTemplate: "zoho-standard"
  });
  const load = () => api.get("/clients").then(r => setItems(r.data));
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.name) return toast.error("Client name required");
    try {
      await api.post("/clients", form);
      toast.success("Client added");
      setForm({ name: "", email: "", phone: "", company: "", address: "", taxId: "", currency: "USD", language: "en", defaultTemplate: "zoho-standard" });
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || "Failed");
    }
  };
  const remove = async (id) => {
    if (!confirm("Delete client?")) return;
    await api.delete(`/clients/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <div className="container-app py-8">
      <h1 className="text-3xl font-bold mb-1">Clients</h1>
      <p className="text-slate-500 mb-6">Save clients with preferred currency, language, and invoice template.</p>

      <div className="card mb-6">
        <h2 className="font-semibold mb-3">Add client</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input className="input" placeholder="Client name*" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <input className="input" placeholder="Company" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
          <input className="input" placeholder="Tax ID" value={form.taxId} onChange={e => setForm({ ...form, taxId: e.target.value })} />
          <input className="input" placeholder="Address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
          <div>
            <label className="label">Preferred Currency</label>
            <select className="input" value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })}>
              {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Preferred Template</label>
            <select className="input" value={form.defaultTemplate} onChange={e => setForm({ ...form, defaultTemplate: e.target.value })}>
              {INVOICE_TEMPLATES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Language</label>
            <select className="input" value={form.language} onChange={e => setForm({ ...form, language: e.target.value })}>
              <option value="en">English</option>
              <option value="ur">Urdu</option>
              <option value="ar">Arabic</option>
              <option value="fr">French</option>
              <option value="es">Spanish</option>
              <option value="hi">Hindi</option>
            </select>
          </div>
        </div>
        <button className="btn mt-3" onClick={create}><Plus className="h-4 w-4 mr-1"/> Add client</button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Currency</th><th>Template</th><th>Language</th><th></th></tr>
          </thead>
          <tbody>
            {items.map(c => (
              <tr key={c._id}>
                <td className="font-medium">{c.name}</td>
                <td>{c.email}</td>
                <td>{c.currency}</td>
                <td><span className="badge badge-slate">{c.defaultTemplate}</span></td>
                <td>{c.language}</td>
                <td><button className="btn-ghost text-red-600" onClick={() => remove(c._id)}><Trash2 className="h-4 w-4"/></button></td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan="6" className="text-center py-6 text-slate-500">No clients yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}