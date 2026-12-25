import { useEffect, useState } from "react";
import api from "../api/client.js";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get("/tracker/stats").then(r => setStats(r.data)); }, []);
  if (!stats) return <div className="card">Loading…</div>;
  return (
    <div className="card">
      <h1>Dashboard</h1>
      <div className="row">
        <div className="card"><label>Total invoices</label><h2>{stats.totalInvoices}</h2></div>
        <div className="card"><label>Outstanding</label><h2>{stats.totalOutstanding.toFixed(2)}</h2></div>
        <div className="card"><label>Overdue</label><h2>{stats.overdueAmount.toFixed(2)}</h2></div>
        <div className="card"><label>Collection rate</label><h2>{stats.collectionRate}%</h2></div>
      </div>
    </div>
  );
}