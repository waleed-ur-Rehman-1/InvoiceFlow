import { useEffect, useState } from "react";
import api from "../api/client.js";

export default function OverdueTracker() {
  const [items, setItems] = useState([]);
  const [aging, setAging] = useState(null);

  useEffect(() => {
    api.get("/tracker/overdue").then(r => setItems(r.data));
    api.get("/tracker/aging").then(r => setAging(r.data));
  }, []);

  return (
    <div className="container-app py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Overdue Invoice Tracker</h1>
          <p className="text-slate-500">Aging buckets + collection priority</p>
        </div>
        <a href={`${api.defaults.baseURL}/tracker/export.csv`} className="btn-secondary">
          Export CSV
        </a>
      </div>

      {aging && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Object.entries(aging).map(([k, v]) => (
            <div className="card" key={k}>
              <div className="text-xs text-slate-500 uppercase">{k === "current" ? "Not yet due" : k + " days"}</div>
              <div className="text-xl font-bold mt-1">${v.toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <table className="w-full">
          <thead>
            <tr><th>#</th><th>Client</th><th>Due</th><th>Days overdue</th>
              <th>Category</th><th>Balance</th></tr>
          </thead>
          <tbody>
            {items.map(i => (
              <tr key={i._id}>
                <td className="font-medium">{i.invoiceNumber}</td>
                <td>{i.client?.name}</td>
                <td>{new Date(i.dueDate).toLocaleDateString()}</td>
                <td>{i.daysOverdue}</td>
                <td><span className="badge badge-red">{i.category}</span></td>
                <td className="font-semibold">${i.totals?.balanceDue}</td>
              </tr>
            ))}
            {!items.length && (
              <tr><td colSpan="6" className="text-center text-slate-500 py-8">
                No overdue invoices. Nice.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}