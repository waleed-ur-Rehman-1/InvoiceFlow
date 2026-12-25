import { useEffect, useState } from "react";
import api from "../api/client.js";
import { CheckCircle2, XCircle } from "lucide-react";

export default function EmailLogs() {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState("");

  useEffect(() => { api.get("/reminders/logs").then(r => setLogs(r.data)); }, []);

  const filtered = filter ? logs.filter(l => l.status === filter) : logs;

  return (
    <div className="container-app py-8">
      <h1 className="text-3xl font-bold mb-1">Email Logs</h1>
      <p className="text-slate-500 mb-6">Every reminder sent — with delivery status and message IDs.</p>

      <div className="flex gap-2 mb-4">
        <button className={`btn-ghost ${!filter ? "bg-blue-50 text-blue-600" : ""}`}
          onClick={() => setFilter("")}>All</button>
        <button className={`btn-ghost ${filter === "sent" ? "bg-blue-50 text-blue-600" : ""}`}
          onClick={() => setFilter("sent")}>Sent</button>
        <button className={`btn-ghost ${filter === "failed" ? "bg-blue-50 text-blue-600" : ""}`}
          onClick={() => setFilter("failed")}>Failed</button>
      </div>

      <div className="card">
        <table className="w-full">
          <thead>
            <tr><th>Status</th><th>Type</th><th>Recipient</th><th>Subject</th><th>Sent</th><th>Message ID</th></tr>
          </thead>
          <tbody>
            {filtered.map(l => (
              <tr key={l._id}>
                <td>{l.status === "sent"
                  ? <CheckCircle2 className="h-4 w-4 text-green-600" />
                  : <XCircle className="h-4 w-4 text-red-600" />}</td>
                <td><span className="badge badge-slate">{l.type}</span></td>
                <td>{l.recipient}</td>
                <td className="max-w-xs truncate">{l.subject}</td>
                <td>{new Date(l.sentAt).toLocaleString()}</td>
                <td className="text-xs text-slate-500">{l.messageId || l.error || "—"}</td>
              </tr>
            ))}
            {!filtered.length && (
              <tr><td colSpan="6" className="text-center text-slate-500 py-8">No logs yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}