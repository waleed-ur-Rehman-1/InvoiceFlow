import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client.js";
import SEO from "../components/SEO.jsx";
import InvoiceIcon from "../components/InvoiceIcon.jsx";
import InvoiceLogo from "../components/InvoiceLogo.jsx";
import { getCurrency } from "../data/currencies.js";
import toast from "react-hot-toast";
import {
  Plus, Search, Download, Pencil, FileText, CheckCircle2,
  Clock, AlertCircle, TrendingUp, Wallet, Calendar,
  Copy, X, Filter, Sparkles
} from "lucide-react";

/* ---------- helpers ---------- */

const STATUS_STYLES = {
  draft:           { label: "Draft",     bg: "bg-slate-100",   text: "text-slate-700",   ring: "ring-slate-200",   dot: "bg-slate-400" },
  sent:            { label: "Sent",      bg: "bg-blue-100",    text: "text-blue-700",    ring: "ring-blue-200",    dot: "bg-blue-500" },
  viewed:          { label: "Viewed",    bg: "bg-cyan-100",    text: "text-cyan-700",    ring: "ring-cyan-200",    dot: "bg-cyan-500" },
  partially_paid:  { label: "Partial",   bg: "bg-amber-100",   text: "text-amber-700",   ring: "ring-amber-200",   dot: "bg-amber-500" },
  paid:            { label: "Paid",      bg: "bg-emerald-100", text: "text-emerald-700", ring: "ring-emerald-200", dot: "bg-emerald-500" },
  overdue:         { label: "Overdue",   bg: "bg-red-100",     text: "text-red-700",     ring: "ring-red-200",     dot: "bg-red-500" },
  cancelled:       { label: "Cancelled", bg: "bg-slate-100",   text: "text-slate-500",   ring: "ring-slate-200",   dot: "bg-slate-400" },
  void:            { label: "Void",      bg: "bg-slate-100",   text: "text-slate-500",   ring: "ring-slate-200",   dot: "bg-slate-400" }
};

const STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "draft", label: "Draft" },
  { id: "sent", label: "Sent" },
  { id: "partially_paid", label: "Partial" },
  { id: "paid", label: "Paid" },
  { id: "overdue", label: "Overdue" }
];

function fmtMoney(n, currency) {
  const cur = getCurrency(currency || "USD");
  return `${cur.symbol}${Number(n || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function StatusPill({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.draft;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${s.bg} ${s.text} ${s.ring}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

function Avatar({ name }) {
  const initials = (name || "?")
    .split(" ")
    .map(p => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const palette = [
    "bg-blue-100 text-blue-700",
    "bg-emerald-100 text-emerald-700",
    "bg-amber-100 text-amber-700",
    "bg-purple-100 text-purple-700",
    "bg-rose-100 text-rose-700",
    "bg-cyan-100 text-cyan-700"
  ];
  const hash = [...(name || "")].reduce((a, c) => a + c.charCodeAt(0), 0);
  const color = palette[hash % palette.length];
  return (
    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${color}`}>
      {initials || "?"}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, color = "blue" }) {
  const colors = {
    blue: "from-blue-500 to-blue-600",
    emerald: "from-emerald-500 to-emerald-600",
    amber: "from-amber-500 to-amber-600",
    red: "from-red-500 to-red-600",
    purple: "from-purple-500 to-purple-600"
  };
  return (
    <div className="card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</div>
          <div className="mt-1 text-2xl font-bold text-slate-900 truncate">{value}</div>
          {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${colors[color]} text-white shadow-sm`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function Invoices() {
  const nav = useNavigate();
  const [items, setItems] = useState(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    api.get("/invoices")
      .then(r => setItems(r.data))
      .catch(e => {
        toast.error(e.response?.data?.error || "Could not load invoices");
        setItems([]);
      });
  }, []);

  const stats = useMemo(() => {
    if (!items) return null;
    const totalAmount = items.reduce((s, i) => s + (i.totals?.total || 0), 0);
    const totalBalance = items.reduce((s, i) => s + (i.totals?.balanceDue || 0), 0);
    const paidAmount = totalAmount - totalBalance;
    const overdueCount = items.filter(i => i.status === "overdue").length;
    const paidCount = items.filter(i => i.status === "paid").length;
    return {
      total: items.length,
      totalAmount,
      totalBalance,
      paidAmount,
      overdueCount,
      paidCount
    };
  }, [items]);

  const filtered = useMemo(() => {
    if (!items) return [];
    return items.filter(i => {
      if (statusFilter !== "all" && i.status !== statusFilter) return false;
      if (!q) return true;
      const hay = `${i.invoiceNumber || ""} ${i.client?.name || ""} ${i.client?.email || ""}`.toLowerCase();
      return hay.includes(q.toLowerCase());
    });
  }, [items, q, statusFilter]);

  const copyNumber = (num) => {
    navigator.clipboard.writeText(num);
    toast.success(`Copied ${num}`);
  };

  const downloadPdf = async (inv) => {
    setBusyId(inv._id);
    try {
      const res = await api.post("/public/invoices/generate", inv, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${inv.invoiceNumber || "invoice"}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF downloaded");
    } catch (e) {
      toast.error("Download failed: " + (e.response?.data?.error || e.message));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <SEO
        title="Invoices — Manage, Track & Download PDF | InvoiceFlow"
        description="View, edit, and download all your invoices. Track payment status, outstanding balances, and send reminders — all in one beautiful dashboard."
        canonical="/invoices"
        noIndex
      />

      <div className="container-app py-8">

        {/* ============ HEADER ============ */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <InvoiceLogo className="h-14 w-14 shrink-0" />
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Invoices
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Create, track and get paid — all in one place.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/invoices/new" className="btn shadow-sm">
              <Plus className="h-4 w-4 mr-1.5" /> New invoice
            </Link>
          </div>
        </div>

        {/* ============ STATS ============ */}
        {stats && (
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-8">
            <StatCard
              icon={FileText}
              label="Total invoices"
              value={stats.total}
              sub={`${stats.paidCount} paid · ${stats.overdueCount} overdue`}
              color="blue"
            />
            <StatCard
              icon={TrendingUp}
              label="Total invoiced"
              value={fmtMoney(stats.totalAmount)}
              sub="All time"
              color="purple"
            />
            <StatCard
              icon={Wallet}
              label="Collected"
              value={fmtMoney(stats.paidAmount)}
              sub="Paid & received"
              color="emerald"
            />
            <StatCard
              icon={AlertCircle}
              label="Outstanding"
              value={fmtMoney(stats.totalBalance)}
              sub={stats.overdueCount ? `${stats.overdueCount} overdue` : "All good"}
              color={stats.overdueCount ? "red" : "amber"}
            />
          </div>
        )}

        {/* ============ FILTER BAR ============ */}
        <div className="card mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                className="input pl-10 pr-9"
                placeholder="Search by invoice #, client name, or email…"
                value={q}
                onChange={e => setQ(e.target.value)}
              />
              {q && (
                <button
                  onClick={() => setQ("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1 overflow-x-auto">
              <Filter className="h-4 w-4 text-slate-400 mr-1 shrink-0 hidden sm:block" />
              {STATUS_FILTERS.map(f => (
                <button
                  key={f.id}
                  onClick={() => setStatusFilter(f.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                    statusFilter === f.id
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ============ TABLE ============ */}
        {items === null ? (
          <div className="card text-center py-16 text-slate-500">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600 mb-3" />
            <div>Loading invoices…</div>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            hasInvoices={items.length > 0}
            hasFilters={!!q || statusFilter !== "all"}
            onReset={() => { setQ(""); setStatusFilter("all"); }}
            onCreate={() => nav("/invoices/new")}
          />
        ) : (
          <div className="card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left p-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Invoice
                    </th>
                    <th className="text-left p-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Client
                    </th>
                    <th className="text-left p-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Due date
                    </th>
                    <th className="text-left p-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Status
                    </th>
                    <th className="text-right p-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Total
                    </th>
                    <th className="text-right p-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Balance
                    </th>
                    <th className="w-24"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(inv => {
                    const balance = inv.totals?.balanceDue || 0;
                    const isOverdue = inv.status === "overdue";
                    return (
                      <tr
                        key={inv._id}
                        className="group hover:bg-slate-50/70 transition border-b border-slate-100 last:border-0"
                      >
                        {/* Invoice # */}
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-100 transition">
                              <InvoiceIcon className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <button
                                onClick={() => copyNumber(inv.invoiceNumber)}
                                className="font-mono text-sm font-semibold text-slate-900 hover:text-blue-600 transition inline-flex items-center gap-1.5 group/num"
                                title="Click to copy"
                              >
                                {inv.invoiceNumber}
                                <Copy className="h-3 w-3 opacity-0 group-hover/num:opacity-60 transition" />
                              </button>
                              <div className="text-xs text-slate-400 mt-0.5">
                                Issued {fmtDate(inv.issueDate)}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Client */}
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <Avatar name={inv.client?.name} />
                            <div className="min-w-0">
                              <div className="font-medium text-slate-900 truncate">
                                {inv.client?.name || "—"}
                              </div>
                              {inv.client?.email && (
                                <div className="text-xs text-slate-500 truncate max-w-[200px]">
                                  {inv.client.email}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Due date */}
                        <td className="p-4">
                          <div className="flex items-center gap-1.5 text-sm text-slate-700">
                            <Calendar className={`h-3.5 w-3.5 ${isOverdue ? "text-red-500" : "text-slate-400"}`} />
                            <span className={isOverdue ? "text-red-600 font-medium" : ""}>
                              {fmtDate(inv.dueDate)}
                            </span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="p-4">
                          <StatusPill status={inv.status} />
                        </td>

                        {/* Total */}
                        <td className="p-4 text-right">
                          <div className="text-sm font-semibold text-slate-900 whitespace-nowrap">
                            {fmtMoney(inv.totals?.total, inv.currency)}
                          </div>
                        </td>

                        {/* Balance */}
                        <td className="p-4 text-right">
                          {balance > 0 ? (
                            <div className="text-sm font-semibold text-amber-600 whitespace-nowrap">
                              {fmtMoney(balance, inv.currency)}
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Paid
                            </div>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition">
                            <button
                              onClick={() => downloadPdf(inv)}
                              disabled={busyId === inv._id}
                              className="btn-ghost p-2 rounded-md"
                              title="Download PDF"
                              aria-label="Download PDF"
                            >
                              {busyId === inv._id ? (
                                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
                              ) : (
                                <Download className="h-4 w-4" />
                              )}
                            </button>
                            <Link
                              to={`/invoices/${inv._id}`}
                              className="btn-ghost p-2 rounded-md"
                              title="Edit invoice"
                              aria-label="Edit invoice"
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Table footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
              <span>
                Showing <b className="text-slate-700">{filtered.length}</b>{" "}
                of <b className="text-slate-700">{items.length}</b> invoice
                {items.length === 1 ? "" : "s"}
              </span>
              <span>
                Hover a row for actions · Click the invoice # to copy
              </span>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- empty state ---------- */

function EmptyState({ hasInvoices, hasFilters, onReset, onCreate }) {
  if (hasInvoices && hasFilters) {
    return (
      <div className="card text-center py-16">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
          <Filter className="h-7 w-7 text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-1">
          No invoices match your filter
        </h3>
        <p className="text-sm text-slate-500 mb-4">
          Try a different search term or clear the filters.
        </p>
        <button className="btn-secondary" onClick={onReset}>
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="card text-center py-20 relative overflow-hidden">
      {/* Decorative gradient blob */}
      <div className="absolute inset-0 opacity-30 pointer-events-none"
           style={{
             backgroundImage:
               "radial-gradient(circle at 30% 20%, rgba(37,99,235,.18), transparent 45%), radial-gradient(circle at 70% 80%, rgba(124,58,237,.18), transparent 45%)"
           }} />
      <div className="relative">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-xl">
          <InvoiceIcon className="h-10 w-10 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-2">
          No invoices yet
        </h3>
        <p className="text-sm text-slate-600 mb-6 max-w-md mx-auto">
          Create your first invoice to start tracking payments, sending reminders,
          and getting paid faster. Or scan an existing invoice with AI.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/invoices/new" className="btn">
            <Plus className="h-4 w-4 mr-1.5" /> New invoice
          </Link>
          <Link to="/invoice-generator" className="btn-secondary">
            <Sparkles className="h-4 w-4 mr-1.5" /> Try AI scanner
          </Link>
        </div>
      </div>
    </div>
  );
}