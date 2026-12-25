import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { toast } from "react-hot-toast";
import { UserPlus, Loader2, Eye, EyeOff, Check } from "lucide-react";
import SEO from "../components/SEO.jsx";

export default function Register() {
  const { register, user, loading: authLoading } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "",
    businessName: "",
    email: "",
    password: ""
  });
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!authLoading && user) nav("/dashboard", { replace: true });
  }, [user, authLoading, nav]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const pwRules = {
    length: form.password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(form.password),
    hasNumber: /\d/.test(form.password)
  };
  const pwValid = pwRules.length && pwRules.hasLetter && pwRules.hasNumber;

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if (!pwValid) {
      setErr("Password must be at least 8 characters and include a letter and a number.");
      return;
    }
    setBusy(true);
    try {
      await register(form);
      toast.success("Account created — welcome to InvoiceFlow!");
      nav("/dashboard");
    } catch (ex) {
      setErr(ex.response?.data?.error || "Registration failed. Try a different email.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SEO title="Create your free account — InvoiceFlow"
        description="Create a free InvoiceFlow account. Start with 10 clients, 5 invoices per month, and all the free tools."
        canonical="http://localhost:5173/register" />

      <div className="container-app py-16 max-w-md">
        <div className="card">
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
              <UserPlus className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
          </div>
          <p className="text-sm text-slate-500 mb-6">
            Free forever. No credit card required.
          </p>

          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="name">Your name</label>
                <input id="name" className="input" placeholder="Jane Doe"
                  value={form.name} onChange={set("name")} disabled={busy} />
              </div>
              <div>
                <label className="label" htmlFor="biz">Business name</label>
                <input id="biz" className="input" placeholder="Acme Studio"
                  value={form.businessName} onChange={set("businessName")} disabled={busy} />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" autoComplete="email" required
                className="input" placeholder="you@example.com"
                value={form.email} onChange={set("email")} disabled={busy} />
            </div>

            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <input id="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="new-password" required
                  className="input pr-10" placeholder="At least 8 characters"
                  value={form.password} onChange={set("password")} disabled={busy} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                  tabIndex={-1}>
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <ul className="mt-2 space-y-1 text-xs">
                <li className={pwRules.length ? "text-green-600" : "text-slate-500"}>
                  <Check className={`inline h-3 w-3 mr-1 ${pwRules.length ? "" : "opacity-30"}`} />
                  At least 8 characters
                </li>
                <li className={pwRules.hasLetter ? "text-green-600" : "text-slate-500"}>
                  <Check className={`inline h-3 w-3 mr-1 ${pwRules.hasLetter ? "" : "opacity-30"}`} />
                  Contains a letter
                </li>
                <li className={pwRules.hasNumber ? "text-green-600" : "text-slate-500"}>
                  <Check className={`inline h-3 w-3 mr-1 ${pwRules.hasNumber ? "" : "opacity-30"}`} />
                  Contains a number
                </li>
              </ul>
            </div>

            {err && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {err}
              </div>
            )}

            <button type="submit" className="btn w-full" disabled={busy || !pwValid}>
              {busy ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating account…</>
              ) : (
                "Create free account"
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-blue-600 hover:underline">
              Sign in
            </Link>
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            By creating an account you agree to our{" "}
            <Link to="/policy/terms" className="underline hover:text-slate-600">Terms</Link>{" "}
            and{" "}
            <Link to="/policy/privacy" className="underline hover:text-slate-600">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </>
  );
}