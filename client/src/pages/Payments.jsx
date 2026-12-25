import { useEffect, useState } from "react";
import api from "../api/client.js";

export default function Payments() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get("/payments").then(r => setItems(r.data)); }, []);
  return (
    <div className="card">
      <h1>Payments</h1>
      <table>
        <thead><tr><th>Invoice</th><th>Amount</th><th>Method</th><th>Date</th></tr></thead>
        <tbody>{items.map(p => <tr key={p._id}><td>{p.invoiceId}</td><td>{p.amount}</td><td>{p.method}</td><td>{new Date(p.paidAt).toLocaleDateString()}</td></tr>)}</tbody>
      </table>
    </div>
  );
}