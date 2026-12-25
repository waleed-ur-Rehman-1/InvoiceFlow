import { useEffect, useState } from "react";
import api from "../api/client.js";
import toast from "react-hot-toast";
import {
  BarChart3, Users, CreditCard, FileText, HelpCircle, Globe,
  Shield, Settings, AlertTriangle, Plus, Trash2, Pencil, Loader2, Search
} from "lucide-react";

function Loading() {
  return (
    <div className="card flex items-center justify-center py-12 text-slate-500">
      <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading…
    </div>
  );
}

function StatCard({ label, value, sub }) {
  return (
    <div className="card">
      <div className="text-xs font-medium text-slate-500 uppercase">{label}</div>
      <div className="mt-1 text-2xl font-bold text-slate-900">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
}

/* =================== OVERVIEW =================== */
function Overview() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    api.get("/admin/overview")
      .then(r => setData(r.data))
      .catch(e => setErr(e.response?.data?.error || e.message));
  }, []);

  if (err) return <div className="card text-red-600">{err}</div>;
  if (!data) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total users" value={data.users.total} />
        <StatCard label="Active (30d)" value={data.users.active30d}
          sub={`${data.users.new30d} new in 30d`} />
        <StatCard label="Paid subscriptions"
          value={data.subscriptions.pro + data.subscriptions.business}
          sub={`${data.subscriptions.pro} Pro · ${data.subscriptions.business} Business`} />
        <StatCard label="MRR (est.)" value={`$${data.revenue.mrr}`}
          sub={`$${data.revenue.last30d} collected 30d`} />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Invoices" value={data.invoices.total}
          sub={`${data.invoices.last30d} in 30d`} />
        <StatCard label="Clients" value={data.clients.total} />
        <StatCard label="Payments" value={data.payments.total} />
        <StatCard label="Emails (30d)" value={data.emails.sent30d}
          sub={data.emails.failed30d ? `${data.emails.failed30d} failed` : "all delivered"} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card">
          <h3 className="text-lg font-semibold mb-3">Recent signups</h3>
          <table className="w-full text-sm">
            <thead><tr><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
            <tbody>
              {data.recentUsers.map(u => (
                <tr key={u._id}>
                  <td>{u.email}</td>
                  <td><span className={`badge ${u.role === "user" ? "badge-slate" : "badge-blue"}`}>{u.role}</span></td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold mb-3">Recent failed emails</h3>
          {data.recentFailed.length ? (
            <table className="w-full text-sm">
              <thead><tr><th>To</th><th>Type</th><th>Error</th></tr></thead>
              <tbody>
                {data.recentFailed.map(l => (
                  <tr key={l._id}>
                    <td>{l.recipient}</td>
                    <td>{l.type}</td>
                    <td className="text-red-600 text-xs truncate max-w-xs">{l.error || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <div className="text-slate-500 text-sm">No failed emails. 🎉</div>}
        </div>
      </div>
    </div>
  );
}

/* =================== USERS =================== */
function UsersPanel() {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const load = () => {
    api.get(`/admin/users?search=${encodeURIComponent(search)}&page=${page}`)
      .then(r => setData(r.data))
      .catch(e => toast.error(e.response?.data?.error || "Failed"));
  };
  useEffect(() => { load(); }, [page]);

  const searchSubmit = (e) => { e.preventDefault(); setPage(1); load(); };
  const suspend = async (id, current) => {
    try {
      await api.post(`/admin/users/${id}/suspend`, { suspended: !current });
      toast.success(current ? "Unsuspended" : "Suspended"); load();
    } catch { toast.error("Failed"); }
  };
  const changeRole = async (id, role) => {
    try {
      await api.post(`/admin/users/${id}/role`, { role });
      toast.success("Role updated"); load();
    } catch { toast.error("Failed"); }
  };

  if (!data) return <Loading />;

  return (
    <div className="space-y-4">
      <form onSubmit={searchSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input className="input pl-9" placeholder="Search by email or name"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button type="submit" className="btn">Search</button>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Email</th><th>Name</th><th>Plan</th><th>Role</th>
              <th>Status</th><th>Last login</th><th>Joined</th><th></th>
            </tr>
          </thead>
          <tbody>
            {data.users.map(u => (
              <tr key={u._id}>
                <td className="font-medium">{u.email}</td>
                <td>{u.name || "—"}</td>
                <td>
                  <span className={`badge ${
                    u.subscription.plan === "business" ? "badge-blue" :
                    u.subscription.plan === "pro" ? "badge-green" : "badge-slate"
                  }`}>{u.subscription.plan}</span>
                </td>
                <td>
                  <select value={u.role}
                    onChange={e => changeRole(u._id, e.target.value)}
                    className="input py-1 text-xs">
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                    <option value="superadmin">superadmin</option>
                  </select>
                </td>
                <td>
                  <span className={`badge ${u.suspended ? "badge-red" : "badge-green"}`}>
                    {u.suspended ? "Suspended" : "Active"}
                  </span>
                </td>
                <td>{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : "—"}</td>
                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                <td>
                  <button className={`btn-ghost text-xs ${u.suspended ? "text-green-600" : "text-red-600"}`}
                    onClick={() => suspend(u._id, u.suspended)}>
                    {u.suspended ? "Unblock" : "Block"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
          <span>Total: {data.total}</span>
          <div className="flex items-center gap-2">
            <button className="btn-secondary text-xs" disabled={page <= 1}
              onClick={() => setPage(page - 1)}>← Prev</button>
            <span>Page {page}</span>
            <button className="btn-secondary text-xs" disabled={data.users.length < data.limit}
              onClick={() => setPage(page + 1)}>Next →</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =================== SUBSCRIPTIONS =================== */
function SubscriptionsPanel() {
  const [subs, setSubs] = useState(null);
  const [busy, setBusy] = useState(null);

  const load = () => api.get("/admin/subscriptions").then(r => setSubs(r.data));
  useEffect(() => { load(); }, []);

  const changePlan = async (userId, plan) => {
    setBusy(userId);
    try {
      await api.put(`/admin/subscriptions/${userId}`, { plan });
      toast.success(`Changed to ${plan}`); load();
    } catch (e) {
      toast.error(e.response?.data?.error || "Failed");
    } finally { setBusy(null); }
  };

  if (!subs) return <Loading />;

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th>User</th><th>Plan</th><th>Status</th>
            <th>Stripe subscription</th><th>Period end</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {subs.map(s => (
            <tr key={s._id}>
              <td>{s.user?.email || "—"}</td>
              <td>
                <select value={s.plan}
                  onChange={e => changePlan(s.userId, e.target.value)}
                  className="input py-1 text-xs" disabled={busy === s.userId}>
                  <option value="free">free</option>
                  <option value="pro">pro</option>
                  <option value="business">business</option>
                </select>
              </td>
              <td>
                <span className={`badge ${s.status === "active" ? "badge-green" : "badge-yellow"}`}>
                  {s.status}
                </span>
              </td>
              <td className="text-xs text-slate-500 truncate max-w-xs">
                {s.stripeSubscriptionId || "—"}
              </td>
              <td>{s.currentPeriodEnd ? new Date(s.currentPeriodEnd).toLocaleDateString() : "—"}</td>
              <td>
                {s.stripeCustomerId && (
                  <a href={`https://dashboard.stripe.com/test/customers/${s.stripeCustomerId}`}
                    target="_blank" rel="noreferrer"
                    className="text-xs text-blue-600 hover:underline">Stripe →</a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* =================== BLOG =================== */
function BlogPanel() {
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    slug: "", title: "", excerpt: "", content: "",
    tags: "", published: false, metaTitle: "", metaDescription: ""
  });

  const load = () => api.get("/admin/blog").then(r => setItems(r.data));
  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing("new");
    setForm({ slug: "", title: "", excerpt: "", content: "",
      tags: "", published: false, metaTitle: "", metaDescription: "" });
  };
  const openEdit = (i) => {
    setEditing(i._id);
    setForm({ ...i, tags: (i.tags || []).join(",") });
  };
  const save = async () => {
    try {
      const payload = {
        ...form,
        tags: form.tags.split(",").map(t => t.trim()).filter(Boolean)
      };
      if (editing === "new") await api.post("/admin/blog", payload);
      else await api.put(`/admin/blog/${editing}`, payload);
      toast.success("Saved"); setEditing(null); load();
    } catch (e) { toast.error(e.response?.data?.error || "Failed"); }
  };
  const remove = async (id) => {
    if (!confirm("Delete this post?")) return;
    await api.delete(`/admin/blog/${id}`);
    toast.success("Deleted"); load();
  };

  if (!items) return <Loading />;

  if (editing !== null) {
    return (
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            {editing === "new" ? "New blog post" : "Edit blog post"}
          </h3>
          <button className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="label">Slug</label>
            <input className="input" value={form.slug}
              onChange={e => setForm({ ...form, slug: e.target.value })} /></div>
          <div><label className="label">Title</label>
            <input className="input" value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })} /></div>
        </div>
        <div><label className="label">Excerpt</label>
          <textarea className="input" rows="2" value={form.excerpt}
            onChange={e => setForm({ ...form, excerpt: e.target.value })} /></div>
        <div><label className="label">Content (Markdown)</label>
          <textarea className="input" rows="12" value={form.content}
            onChange={e => setForm({ ...form, content: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="label">Tags (comma-separated)</label>
            <input className="input" value={form.tags}
              onChange={e => setForm({ ...form, tags: e.target.value })} /></div>
          <div><label className="label">Meta title</label>
            <input className="input" value={form.metaTitle}
              onChange={e => setForm({ ...form, metaTitle: e.target.value })} /></div>
        </div>
        <div><label className="label">Meta description</label>
          <textarea className="input" rows="2" value={form.metaDescription}
            onChange={e => setForm({ ...form, metaDescription: e.target.value })} /></div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="pub" checked={form.published}
            onChange={e => setForm({ ...form, published: e.target.checked })} />
          <label htmlFor="pub" className="text-sm">Published</label>
        </div>
        <button className="btn" onClick={save}>Save</button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button className="btn" onClick={openNew}><Plus className="h-4 w-4 mr-1"/>New post</button>
      <div className="card">
        <table className="w-full text-sm">
          <thead><tr><th>Title</th><th>Slug</th><th>Status</th><th>Updated</th><th></th></tr></thead>
          <tbody>
            {items.map(p => (
              <tr key={p._id}>
                <td className="font-medium">{p.title}</td>
                <td className="text-slate-500">{p.slug}</td>
                <td><span className={`badge ${p.published ? "badge-green" : "badge-slate"}`}>
                  {p.published ? "Published" : "Draft"}</span></td>
                <td>{new Date(p.updatedAt || p.createdAt).toLocaleDateString()}</td>
                <td>
                  <button className="btn-ghost" onClick={() => openEdit(p)}><Pencil className="h-4 w-4"/></button>
                  <button className="btn-ghost text-red-600" onClick={() => remove(p._id)}><Trash2 className="h-4 w-4"/></button>
                </td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan="5" className="text-center py-6 text-slate-500">No posts yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* =================== FAQS =================== */
function FaqsPanel() {
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ question: "", answer: "", order: 0, page: "global" });

  const load = () => api.get("/admin/faqs").then(r => setItems(r.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing("new"); setForm({ question: "", answer: "", order: 0, page: "global" }); };
  const openEdit = (i) => { setEditing(i._id); setForm(i); };
  const save = async () => {
    try {
      if (editing === "new") await api.post("/admin/faqs", form);
      else await api.put(`/admin/faqs/${editing}`, form);
      toast.success("Saved"); setEditing(null); load();
    } catch { toast.error("Failed"); }
  };
  const remove = async (id) => {
    if (!confirm("Delete?")) return;
    await api.delete(`/admin/faqs/${id}`);
    toast.success("Deleted"); load();
  };

  if (!items) return <Loading />;

  if (editing !== null) {
    return (
      <div className="card space-y-4">
        <h3 className="text-lg font-semibold">{editing === "new" ? "New FAQ" : "Edit FAQ"}</h3>
        <div><label className="label">Question</label>
          <input className="input" value={form.question}
            onChange={e => setForm({ ...form, question: e.target.value })} /></div>
        <div><label className="label">Answer</label>
          <textarea className="input" rows="4" value={form.answer}
            onChange={e => setForm({ ...form, answer: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="label">Order</label>
            <input className="input" type="number" value={form.order}
              onChange={e => setForm({ ...form, order: +e.target.value })} /></div>
          <div><label className="label">Page</label>
            <input className="input" value={form.page}
              onChange={e => setForm({ ...form, page: e.target.value })} /></div>
        </div>
        <div className="flex gap-2">
          <button className="btn" onClick={save}>Save</button>
          <button className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button className="btn" onClick={openNew}><Plus className="h-4 w-4 mr-1"/>New FAQ</button>
      <div className="card">
        <table className="w-full text-sm">
          <thead><tr><th>Order</th><th>Question</th><th>Page</th><th></th></tr></thead>
          <tbody>
            {items.map(f => (
              <tr key={f._id}>
                <td>{f.order}</td>
                <td>{f.question}</td>
                <td>{f.page}</td>
                <td>
                  <button className="btn-ghost" onClick={() => openEdit(f)}><Pencil className="h-4 w-4"/></button>
                  <button className="btn-ghost text-red-600" onClick={() => remove(f._id)}><Trash2 className="h-4 w-4"/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* =================== SEO =================== */
function SeoPanel() {
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    path: "", title: "", metaDescription: "", h1: "", content: "", jsonLd: ""
  });

  const load = () => api.get("/admin/seo").then(r => setItems(r.data));
  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing("new");
    setForm({ path: "", title: "", metaDescription: "", h1: "", content: "", jsonLd: "" });
  };
  const openEdit = (i) => { setEditing(i._id); setForm(i); };
  const save = async () => {
    try {
      if (editing === "new") await api.post("/admin/seo", form);
      else await api.put(`/admin/seo/${editing}`, form);
      toast.success("Saved"); setEditing(null); load();
    } catch { toast.error("Failed"); }
  };
  const remove = async (id) => {
    if (!confirm("Delete?")) return;
    await api.delete(`/admin/seo/${id}`);
    toast.success("Deleted"); load();
  };

  if (!items) return <Loading />;

  if (editing !== null) {
    return (
      <div className="card space-y-4">
        <h3 className="text-lg font-semibold">
          {editing === "new" ? "New SEO page" : "Edit SEO page"}
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="label">Path</label>
            <input className="input" placeholder="/some-page" value={form.path}
              onChange={e => setForm({ ...form, path: e.target.value })} /></div>
          <div><label className="label">Title</label>
            <input className="input" value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })} /></div>
        </div>
        <div><label className="label">H1</label>
          <input className="input" value={form.h1}
            onChange={e => setForm({ ...form, h1: e.target.value })} /></div>
        <div><label className="label">Meta description</label>
          <textarea className="input" rows="2" value={form.metaDescription}
            onChange={e => setForm({ ...form, metaDescription: e.target.value })} /></div>
        <div><label className="label">Content</label>
          <textarea className="input" rows="8" value={form.content}
            onChange={e => setForm({ ...form, content: e.target.value })} /></div>
        <div><label className="label">JSON-LD</label>
          <textarea className="input font-mono text-xs" rows="4" value={form.jsonLd}
            onChange={e => setForm({ ...form, jsonLd: e.target.value })} /></div>
        <div className="flex gap-2">
          <button className="btn" onClick={save}>Save</button>
          <button className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button className="btn" onClick={openNew}><Plus className="h-4 w-4 mr-1"/>New SEO page</button>
      <div className="card">
        <table className="w-full text-sm">
          <thead><tr><th>Path</th><th>Title</th><th></th></tr></thead>
          <tbody>
            {items.map(p => (
              <tr key={p._id}>
                <td className="font-mono text-xs">{p.path}</td>
                <td>{p.title}</td>
                <td>
                  <button className="btn-ghost" onClick={() => openEdit(p)}><Pencil className="h-4 w-4"/></button>
                  <button className="btn-ghost text-red-600" onClick={() => remove(p._id)}><Trash2 className="h-4 w-4"/></button>
                </td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan="3" className="text-center py-6 text-slate-500">No SEO pages yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* =================== POLICIES =================== */
function PoliciesPanel() {
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ slug: "", title: "", content: "" });

  const load = () => api.get("/admin/policies").then(r => setItems(r.data));
  useEffect(() => { load(); }, []);

  const openEdit = (p) => { setEditing(p.slug); setForm(p); };
  const save = async () => {
    try {
      await api.put(`/admin/policies/${form.slug}`,
        { title: form.title, content: form.content });
      toast.success("Saved"); setEditing(null); load();
    } catch { toast.error("Failed"); }
  };

  if (!items) return <Loading />;

  if (editing) {
    return (
      <div className="card space-y-4">
        <h3 className="text-lg font-semibold">Edit policy: {editing}</h3>
        <div><label className="label">Title</label>
          <input className="input" value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })} /></div>
        <div><label className="label">Content (Markdown)</label>
          <textarea className="input" rows="20" value={form.content}
            onChange={e => setForm({ ...form, content: e.target.value })} /></div>
        <div className="flex gap-2">
          <button className="btn" onClick={save}>Save</button>
          <button className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <table className="w-full text-sm">
        <thead><tr><th>Slug</th><th>Title</th><th>Updated</th><th></th></tr></thead>
        <tbody>
          {items.map(p => (
            <tr key={p._id}>
              <td className="font-mono text-xs">{p.slug}</td>
              <td>{p.title}</td>
              <td>{new Date(p.updatedAt).toLocaleDateString()}</td>
              <td><button className="btn-ghost" onClick={() => openEdit(p)}><Pencil className="h-4 w-4"/></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* =================== SETTINGS =================== */
function SettingsPanel() {
  const [cfg, setCfg] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get("/admin/config").then(r => setCfg(r.data)); }, []);

  const save = async () => {
    setBusy(true);
    try { await api.put("/admin/config", cfg); toast.success("Saved"); }
    catch { toast.error("Failed"); }
    finally { setBusy(false); }
  };

  if (!cfg) return <Loading />;

  const setPricing = (plan, cycle, value) => {
    setCfg({
      ...cfg,
      pricing: {
        ...cfg.pricing,
        [plan]: { ...cfg.pricing[plan], [cycle]: +value }
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h3 className="text-lg font-semibold mb-1">Display pricing</h3>
        <p className="text-sm text-slate-500 mb-4">
          For pricing page display. Update Stripe prices separately in your Stripe dashboard for the live checkout amounts.
        </p>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium mb-2">Pro</h4>
            <label className="label">Monthly ($)</label>
            <input type="number" className="input mb-2"
              value={cfg.pricing?.pro?.monthly || 19}
              onChange={e => setPricing("pro", "monthly", e.target.value)} />
            <label className="label">Yearly ($)</label>
            <input type="number" className="input"
              value={cfg.pricing?.pro?.yearly || 190}
              onChange={e => setPricing("pro", "yearly", e.target.value)} />
          </div>
          <div>
            <h4 className="font-medium mb-2">Business</h4>
            <label className="label">Monthly ($)</label>
            <input type="number" className="input mb-2"
              value={cfg.pricing?.business?.monthly || 49}
              onChange={e => setPricing("business", "monthly", e.target.value)} />
            <label className="label">Yearly ($)</label>
            <input type="number" className="input"
              value={cfg.pricing?.business?.yearly || 490}
              onChange={e => setPricing("business", "yearly", e.target.value)} />
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Announcement banner</h3>
        <div className="flex items-center gap-2 mb-2">
          <input type="checkbox" id="annActive" checked={!!cfg.announcement?.active}
            onChange={e => setCfg({ ...cfg, announcement: { ...cfg.announcement, active: e.target.checked } })} />
          <label htmlFor="annActive" className="text-sm">Active</label>
        </div>
        <input className="input" placeholder="Banner text"
          value={cfg.announcement?.text || ""}
          onChange={e => setCfg({ ...cfg, announcement: { ...cfg.announcement, text: e.target.value } })} />
      </div>

      <button className="btn" onClick={save} disabled={busy}>
        {busy ? "Saving…" : "Save changes"}
      </button>
    </div>
  );
}

/* =================== JOBS =================== */
function JobsPanel() {
  const [jobs, setJobs] = useState(null);
  useEffect(() => { api.get("/admin/jobs/failed").then(r => setJobs(r.data)); }, []);

  if (!jobs) return <Loading />;

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Failed email jobs (last 100)</h3>
      {jobs.length ? (
        <table className="w-full text-sm">
          <thead>
            <tr><th>Date</th><th>Type</th><th>Recipient</th><th>Subject</th><th>Error</th></tr>
          </thead>
          <tbody>
            {jobs.map(j => (
              <tr key={j._id}>
                <td>{new Date(j.sentAt || j.createdAt).toLocaleString()}</td>
                <td><span className="badge badge-slate">{j.type}</span></td>
                <td>{j.recipient}</td>
                <td className="truncate max-w-xs">{j.subject}</td>
                <td className="text-red-600 text-xs">{j.error || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="text-center py-8 text-slate-500">No failed jobs. 🎉</div>
      )}
    </div>
  );
}

/* =================== MAIN =================== */
export default function Admin() {
  const [tab, setTab] = useState("overview");

  const TABS = [
    { id: "overview",      label: "Overview",      icon: BarChart3,      C: Overview },
    { id: "users",         label: "Users",         icon: Users,          C: UsersPanel },
    { id: "subscriptions", label: "Subscriptions", icon: CreditCard,     C: SubscriptionsPanel },
    { id: "blog",          label: "Blog",          icon: FileText,       C: BlogPanel },
    { id: "faqs",          label: "FAQs",          icon: HelpCircle,     C: FaqsPanel },
    { id: "seo",           label: "SEO",           icon: Globe,          C: SeoPanel },
    { id: "policies",      label: "Policies",      icon: Shield,         C: PoliciesPanel },
    { id: "settings",      label: "Settings",      icon: Settings,       C: SettingsPanel },
    { id: "jobs",          label: "Jobs",          icon: AlertTriangle,  C: JobsPanel }
  ];

  const Current = (TABS.find(t => t.id === tab) || TABS[0]).C;

  return (
    <div className="container-app py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Admin Panel</h1>
        <p className="text-slate-500">
          Platform management — users, subscriptions, content, and system settings.
        </p>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-slate-200 mb-6 overflow-x-auto">
        {TABS.map(t => (
          <button key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition ${
              tab === t.id
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}>
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      <Current />
    </div>
  );
}