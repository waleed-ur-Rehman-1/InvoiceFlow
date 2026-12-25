import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { toast } from "react-hot-toast";
import { LogIn, Loader2, Eye, EyeOff } from "lucide-react";
import SEO from "../components/SEO.jsx";

export default function Login() {
  const { login, user, loading: authLoading } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  // Already logged in? Go to dashboard
  useEffect(() => {
    if (!authLoading && user) nav("/dashboard", { replace: true });
  }, [user, authLoading, nav]);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      await login(email, password);
      toast.success("Welcome back!");
      nav("/dashboard");
    } catch (ex) {
      setErr(ex.response?.data?.error || "Login failed. Check your email and password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SEO title="Sign in — InvoiceFlow"
        description="Sign in to your InvoiceFlow account."
        canonical="http://localhost:5173/login" />

      <div className="container-app py-16 max-w-md">
        <div className="card">
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
              <LogIn className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
          </div>
          <p className="text-sm text-slate-500 mb-6">
            Sign in to manage invoices, clients, and reminders.
          </p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                className="input"
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={busy}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="label" htmlFor="password" style={{ marginBottom: 0 }}>Password</label>
                <Link to="/forgot-password"
                  className="text-xs text-blue-600 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  className="input pr-10"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={busy}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                  tabIndex={-1}>
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {err && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {err}
              </div>
            )}

            <button type="submit" className="btn w-full" disabled={busy}>
              {busy ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing in…</>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-600">
            Don't have an account?{" "}
            <Link to="/register" className="font-medium text-blue-600 hover:underline">
              Create one free
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-slate-500">
          Protected by TLS · bcrypt password hashing
        </div>
      </div>
    </>
  );
}