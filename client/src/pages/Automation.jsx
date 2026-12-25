import { useEffect, useState } from "react";
import api from "../api/client.js";

export default function Automation() {
  const [invoices, setInvoices] = useState([]);
  const [invoiceId, setInvoiceId] = useState("");
  const [type, setType] = useState("on_due");
  const [runAt, setRunAt] = useState(new Date(Date.now() + 3600_000).toISOString().slice(0, 16));
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    api.get("/invoices").then(r => { setInvoices(r.data); if (r.data[0]) setInvoiceId(r.data[0]._id); });
    api.get("/reminders/logs").then(r => setLogs(r.data));
  }, []);

  const schedule = async () => {
    await api.post("/reminders/schedule", { invoiceId, type, runAt, tone: "professional" });
    alert("Scheduled");
  };

  return (
    <div className="card">
      <h1>Automation</h1>
      <div className="row">
        <div><label>Invoice</label>
          <select value={invoiceId} onChange={e => setInvoiceId(e.target.value)}>
            {invoices.map(i => <option key={i._id} value={i._id}>{i.invoiceNumber} – {i.client?.name}</option>)}
          </select>
        </div>
        <div><label>Type</label>
          <select value={type} onChange={e => setType(e.target.value)}>
            <option value="before_due">Before due</option>
            <option value="on_due">On due</option>
            <option value="overdue_7">Overdue 7</option>
            <option value="overdue_14">Overdue 14</option>
            <option value="overdue_30">Overdue 30</option>
          </select>
        </div>
        <div><label>Send at</label><input type="datetime-local" value={runAt} onChange={e => setRunAt(e.target.value)} /></div>
        <div style={{ alignSelf: "end" }}><button className="btn" onClick={schedule}>Schedule</button></div>
      </div>
      <h3>Sent logs</h3>
      <table>
        <thead><tr><th>Type</th><th>To</th><th>Subject</th><th>Sent</th></tr></thead>
        <tbody>{logs.map(l => <tr key={l._id}><td>{l.type}</td><td>{l.recipient}</td><td>{l.subject}</td><td>{new Date(l.sentAt).toLocaleString()}</td></tr>)}</tbody>
      </table>
    </div>
  );
}