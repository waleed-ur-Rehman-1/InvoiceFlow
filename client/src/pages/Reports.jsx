import { useEffect, useState } from "react";
import api from "../api/client.js";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

const COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

export default function Reports() {
  const [data, setData] = useState(null);
  const [aging, setAging] = useState(null);

  useEffect(() => {
    api.get("/reports/summary").then(r => setData(r.data));
    api.get("/tracker/aging").then(r => setAging(r.data)).catch(() => {});
  }, []);

  if (!data) return <div className="container-app py-8 text-slate-500">Loading…</div>;

  const months = Object.keys(data.monthly).sort();
  const monthlyData = months.map(m => ({ month: m, ...data.monthly[m] }));
  const methodData = Object.entries(data.methodWise).map(([name, value]) => ({ name, value }));
  const agingData = aging ? Object.entries(aging).map(([name, value]) => ({ name, value })) : [];

  return (
    <div className="container-app py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports & Analytics</h1>
        <p className="text-slate-500">Revenue trends, collection performance, aging and payment methods.</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="text-xs text-slate-500 uppercase">Total collected</div>
          <div className="text-2xl font-bold mt-1">${data.metrics.paidTotal.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="text-xs text-slate-500 uppercase">Payments received</div>
          <div className="text-2xl font-bold mt-1">{data.metrics.paidCount}</div>
        </div>
        <div className="card">
          <div className="text-xs text-slate-500 uppercase">Avg days to pay</div>
          <div className="text-2xl font-bold mt-1">{data.metrics.avgDaysToPay}</div>
        </div>
        <div className="card">
          <div className="text-xs text-slate-500 uppercase">Total clients</div>
          <div className="text-2xl font-bold mt-1">{Object.keys(data.clientWise).length}</div>
        </div>
      </div>

      {/* Monthly chart */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Monthly trend</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="invoiced" fill="#2563eb" name="Invoiced" />
            <Bar dataKey="collected" fill="#10b981" name="Collected" />
            <Bar dataKey="outstanding" fill="#f59e0b" name="Outstanding" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Payment methods */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Payment methods</h2>
          {methodData.length ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={methodData} dataKey="value" nameKey="name"
                  cx="50%" cy="50%" outerRadius={90} label>
                  {methodData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="text-slate-500">No payments recorded yet.</div>}
        </div>

        {/* Aging */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">AR Aging</h2>
          {agingData.length ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={agingData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#ef4444" name="$ outstanding" />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="text-slate-500">No outstanding balances.</div>}
        </div>
      </div>

      {/* Top clients */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Top clients by revenue</h2>
        <table>
          <thead><tr><th>Client</th><th>Invoiced</th><th>Collected</th><th>Outstanding</th></tr></thead>
          <tbody>
            {data.topClients.map(c => (
              <tr key={c.name}>
                <td className="font-medium">{c.name}</td>
                <td>${c.invoiced.toLocaleString()}</td>
                <td>${c.collected.toLocaleString()}</td>
                <td>${(c.invoiced - c.collected).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}