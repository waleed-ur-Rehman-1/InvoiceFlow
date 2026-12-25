import { useEffect, useState } from "react";
import api from "../api/client.js";
import toast from "react-hot-toast";

const DEFAULT_SCHEDULE = [
  { daysOffset: -5, tone: "friendly", enabled: true },
  { daysOffset: 0, tone: "professional", enabled: true },
  { daysOffset: 7, tone: "firm", enabled: true },
  { daysOffset: 14, tone: "urgent", enabled: true },
  { daysOffset: 30, tone: "final", enabled: true }
];

export default function BusinessProfile() {
  const [ws, setWs] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/profile").then(r => {
      const w = r.data;
      if (!w.business.reminderSchedule?.length) {
        w.business.reminderSchedule = DEFAULT_SCHEDULE;
      }
      setWs(w);
    });
  }, []);

  if (!ws) return <div className="container-app py-8 text-slate-500">Loading…</div>;

  const setB = (k, v) => setWs({ ...ws, business: { ...ws.business, [k]: v } });

  const onLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      toast.error("Logo must be under 200KB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setB("logoUrl", reader.result);
    reader.readAsDataURL(file);
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.put("/profile", ws.business);
      toast.success("Saved");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed");
    } finally { setSaving(false); }
  };

  const setRule = (i, k, v) => {
    const schedule = [...ws.business.reminderSchedule];
    schedule[i] = { ...schedule[i], [k]: v };
    setB("reminderSchedule", schedule);
  };
  const addRule = () => setB("reminderSchedule", [
    ...ws.business.reminderSchedule, { daysOffset: 0, tone: "professional", enabled: true }
  ]);
  const removeRule = (i) => {
    const schedule = ws.business.reminderSchedule.filter((_, idx) => idx !== i);
    setB("reminderSchedule", schedule);
  };

  return (
    <div className="container-app py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Business Profile & Branding</h1>
        <p className="text-slate-500">Appears on every invoice and email you send.</p>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Business info</h2>
        <div className="grid grid-cols-3 gap-4">
          <div><label className="label">Name</label>
            <input className="input" value={ws.business.name || ""}
              onChange={e => setB("name", e.target.value)} /></div>
          <div><label className="label">Email</label>
            <input className="input" value={ws.business.email || ""}
              onChange={e => setB("email", e.target.value)} /></div>
          <div><label className="label">Phone</label>
            <input className="input" value={ws.business.phone || ""}
              onChange={e => setB("phone", e.target.value)} /></div>
        </div>
        <div className="mt-2"><label className="label">Address</label>
          <input className="input" value={ws.business.address || ""}
            onChange={e => setB("address", e.target.value)} /></div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Branding</h2>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="label">Logo</label>
            {ws.business.logoUrl && (
              <img src={ws.business.logoUrl} alt="Logo" className="h-16 mb-2 border rounded p-1 bg-white" />
            )}
            <input type="file" accept="image/*" onChange={onLogo} className="block w-full text-sm" />
            <div className="text-xs text-slate-500 mt-1">PNG / JPG · max 200KB</div>
            {ws.business.logoUrl && (
              <button className="btn-ghost text-red-600 text-xs mt-2"
                onClick={() => setB("logoUrl", "")}>Remove logo</button>
            )}
          </div>
          <div>
            <label className="label">Brand color</label>
            <div className="flex items-center gap-3">
              <input type="color" value={ws.business.brandColor || "#2563eb"}
                onChange={e => setB("brandColor", e.target.value)}
                className="h-10 w-20 border rounded cursor-pointer" />
              <input className="input" value={ws.business.brandColor || "#2563eb"}
                onChange={e => setB("brandColor", e.target.value)} />
            </div>
            <div className="mt-2 rounded p-3 text-white text-sm"
              style={{ background: ws.business.brandColor || "#2563eb" }}>
              Preview: this color appears on the invoice header
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-1">Automated reminder schedule</h2>
        <p className="text-sm text-slate-500 mb-4">
          Pro feature. Reminder worker runs every 30 minutes and sends the right email based on invoice due date.
          Negative = days before due, positive = days after due.
        </p>
        <table className="w-full mb-2">
          <thead><tr><th>Days offset</th><th>Tone</th><th>Enabled</th><th></th></tr></thead>
          <tbody>
            {ws.business.reminderSchedule.map((r, i) => (
              <tr key={i}>
                <td>
                  <input className="input w-24" type="number" value={r.daysOffset}
                    onChange={e => setRule(i, "daysOffset", +e.target.value)} />
                </td>
                <td>
                  <select className="input" value={r.tone}
                    onChange={e => setRule(i, "tone", e.target.value)}>
                    {["friendly","polite","professional","firm","urgent","final"].map(t =>
                      <option key={t}>{t}</option>)}
                  </select>
                </td>
                <td>
                  <input type="checkbox" checked={r.enabled}
                    onChange={e => setRule(i, "enabled", e.target.checked)} />
                </td>
                <td>
                  <button className="btn-ghost text-red-600"
                    onClick={() => removeRule(i)}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="btn-secondary" onClick={addRule}>+ Add reminder</button>
      </div>

      <div className="flex gap-2">
        <button className="btn" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}