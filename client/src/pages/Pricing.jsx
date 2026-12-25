import { useEffect, useState } from "react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Check, Sparkles, Zap, Building2 } from "lucide-react";
import SEO from "../components/SEO.jsx";

const FEATURES = [
  { label: "Invoice generator + PDF",              free: true,       pro: true,          business: true },
  { label: "Reminder email generator",             free: "5/mo",     pro: "Unlimited",   business: "Unlimited" },
  { label: "Reminder templates",                   free: "10",       pro: "15 + custom", business: "15 + custom" },
  { label: "Saved clients",                        free: "10",       pro: "Unlimited",   business: "Unlimited" },
  { label: "Saved invoices / month",               free: "5",        pro: "Unlimited",   business: "Unlimited" },
  { label: "Overdue tracker",                      free: "Basic",    pro: "Advanced + aging", business: "Advanced + aging" },
  { label: "Automated reminder engine",            free: false,      pro: true,          business: true },
  { label: "Recurring invoices",                   free: false,      pro: true,          business: true },
  { label: "Custom branding (logo + color)",       free: "Limited",  pro: true,          business: true },
  { label: "Advanced analytics",                   free: false,      pro: true,          business: true },
  { label: "CSV exports",                          free: "Limited",  pro: true,          business: true },
  { label: "Email logs + delivery",                free: false,      pro: true,          business: true },
  { label: "Team seats",                           free: "1",        pro: "1",           business: "3 (+ $12/seat)" },
  { label: "White-label PDF",                      free: false,      pro: false,         business: true },
  { label: "API access",                           free: false,      pro: false,         business: true },
  { label: "Support",                              free: "Community", pro: "Email (24h)", business: "Priority chat" }
];

const PLANS = [
  {
    id: "free",
    name: "Free",
    icon: Zap,
    tagline: "Try every tool. No card needed.",
    monthly: 0, yearly: 0,
    cta: { guest: "Start free", free: "Current plan", pro: "Downgrade", business: "Downgrade" },
    highlight: false
  },
  {
    id: "pro",
    name: "Pro",
    icon: Sparkles,
    tagline: "For freelancers and solo businesses.",
    monthly: 19, yearly: 190,
    cta: { guest: "Start free first", free: "Upgrade to Pro", pro: "Manage subscription", business: "Downgrade to Pro" },
    highlight: true,
    badge: "Most popular"
  },
  {
    id: "business",
    name: "Business",
    icon: Building2,
    tagline: "For agencies and small teams.",
    monthly: 49, yearly: 490,
    cta: { guest: "Start free first", free: "Upgrade to Business", pro: "Upgrade to Business", business: "Manage subscription" },
    highlight: false
  }
];

const RANK = { free: 0, pro: 1, business: 2 };

export default function Pricing() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [cycle, setCycle] = useState("monthly");
  const [loading, setLoading] = useState(null);
  const [sub, setSub] = useState(undefined); // undefined = loading, null = not logged in, obj = loaded

  useEffect(() => {
    if (!user) { setSub(null); return; }
    api.get("/subscriptions")
      .then(r => setSub(r.data))
      .catch(() => setSub({ plan: "free" }));
  }, [user]);

  const currentPlan = sub?.plan || "free";

  const startCheckout = async (planId) => {
    if (!user) { nav("/register"); return; }
    setLoading(planId);
    try {
      const { data } = await api.post("/subscriptions/checkout", { plan: planId, cycle });
      window.location.href = data.url;
    } catch (e) {
      toast.error(e.response?.data?.error || "Could not start checkout");
      setLoading(null);
    }
  };

  const openPortal = async () => {
    setLoading("portal");
    try {
      const { data } = await api.post("/subscriptions/portal");
      window.location.href = data.url;
    } catch (e) {
      toast.error(e.response?.data?.error || "Could not open billing portal");
      setLoading(null);
    }
  };

  const buttonLabel = (plan) => {
    if (!user) return plan.id === "pro" ? "Get started free" : plan.cta.guest;
    if (currentPlan === plan.id) return "Current plan";
    if (RANK[currentPlan] < RANK[plan.id]) return plan.cta[currentPlan] || `Upgrade to ${plan.name}`;
    return `Downgrade to ${plan.name}`;
  };

  const handleClick = (plan) => {
    if (!user) { nav("/register"); return; }
    if (currentPlan === plan.id) return; // no-op on current plan
    if (RANK[plan.id] > RANK[currentPlan]) return startCheckout(plan.id);
    return openPortal(); // downgrade via Stripe portal
  };

  const isCurrent = (plan) => user && currentPlan === plan.id;

  return (
    <>
      <SEO
        title="Pricing — InvoiceFlow Free, Pro & Business"
        description="Start free forever. Pro at $19/mo for freelancers. Business at $49/mo for agencies with 3 team seats, white-label PDFs and API access."
        canonical="http://localhost:5173/pricing"
      />
      <div className="container-app py-16">

        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="badge badge-blue mb-4">Pricing</span>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Free forever. Pro when you're ready.<br />Business when you grow.
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            All core tools are free — no card required. Upgrade the moment automated reminders, unlimited clients, or team seats matter.
          </p>

          <div className="mt-8 inline-flex items-center rounded-full border border-slate-200 bg-white p-1">
            <button
              onClick={() => setCycle("monthly")}
              className={`rounded-full px-5 py-2 text-sm font-medium transition ${cycle === "monthly" ? "bg-blue-600 text-white" : "text-slate-600"}`}>
              Monthly
            </button>
            <button
              onClick={() => setCycle("yearly")}
              className={`rounded-full px-5 py-2 text-sm font-medium transition ${cycle === "yearly" ? "bg-blue-600 text-white" : "text-slate-600"}`}>
              Yearly <span className="ml-1 text-xs">(save 17%)</span>
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3 max-w-6xl mx-auto">
          {PLANS.map(plan => {
            const Icon = plan.icon;
            const price = cycle === "monthly" ? plan.monthly : plan.yearly;
            const cycleLabel = cycle === "monthly" ? "/month" : "/year";
            const loadingKey = loading === plan.id;
            return (
              <div
                key={plan.id}
                className={`card flex flex-col relative ${plan.highlight ? "border-2 border-blue-600 shadow-xl" : ""}`}>
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                      {plan.badge}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 mb-2">
                  <Icon className={`h-5 w-5 ${plan.highlight ? "text-blue-600" : "text-slate-600"}`} />
                  <h2 className="text-xl font-bold text-slate-900">{plan.name}</h2>
                </div>
                <p className="text-sm text-slate-500 mb-6">{plan.tagline}</p>

                <div className="mb-6">
                  <span className="text-5xl font-extrabold text-slate-900">${price}</span>
                  <span className="text-slate-500">{cycleLabel}</span>
                  {cycle === "yearly" && plan.yearly > 0 && (
                    <div className="text-xs text-green-600 mt-1">2 months free</div>
                  )}
                </div>

                {isCurrent(plan) ? (
                  <button className="btn-secondary w-full mb-6" disabled>
                    ✓ Current plan
                  </button>
                ) : (
                  <button
                    onClick={() => handleClick(plan)}
                    className={`${plan.highlight ? "btn" : "btn-secondary"} w-full mb-6`}
                    disabled={loadingKey || (user && RANK[plan.id] < RANK[currentPlan])}
                    title={user && RANK[plan.id] < RANK[currentPlan] ? "Manage downgrade in the billing portal" : ""}>
                    {loadingKey
                      ? "Redirecting…"
                      : buttonLabel(plan)}
                  </button>
                )}

                <ul className="space-y-3 flex-1">
                  {FEATURES.map((f, i) => {
                    const value = f[plan.id];
                    const included = value !== false;
                    return (
                      <li key={i} className="flex items-start gap-3 text-sm">
                        {included ? (
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                        ) : (
                          <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">–</span>
                        )}
                        <span className={included ? "text-slate-700" : "text-slate-400"}>
                          {f.label}
                          {typeof value === "string" && (
                            <span className="ml-1 text-xs text-slate-500">({value})</span>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Enterprise callout */}
        <div className="mt-12 max-w-4xl mx-auto card bg-slate-900 text-white border-0">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-bold">Enterprise</h3>
              <p className="text-slate-300 mt-1">Unlimited seats · SSO · dedicated manager · custom SLA · white-label domain</p>
            </div>
            <a href="mailto:sales@invoiceflow.app" className="btn whitespace-nowrap">
              Contact sales →
            </a>
          </div>
        </div>

        <div className="mt-12 max-w-2xl mx-auto text-center text-sm text-slate-500 space-y-1">
          <p>All paid plans: 256-bit TLS encryption · bcrypt passwords · workspace isolation · 14-day money-back guarantee.</p>
          <p>Cancel anytime from the Stripe billing portal. Prices in USD.</p>
        </div>
      </div>
    </>
  );
}