import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import { toast } from "react-hot-toast";
import { KeyRound, Loader2 } from "lucide-react";
import SEO from "../components/SEO.jsx";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setSent(true);
      toast.success("If that email exists, we've sent a reset link.");
    } catch (ex) {
      toast.error(ex.response?.data?.error || "Could not send reset email");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SEO title="Reset password — InvoiceFlow" description="Reset your InvoiceFlow password." />
      <div className="container-app py-16 max-w-md">
        <div className="card">
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
              <KeyRound className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold">Reset password</h1>
          </div>
          <p className="text-sm text-slate-500 mb-6">
            Enter your email and we'll send you a reset link.
          </p>

          {sent ? (
            <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-3 text-sm text-green-800">
              Check your inbox. If <b>{email}</b> matches an account, a reset link is on its way.
              <div className="mt-3">
                <Link to="/login" className="text-blue-600 hover:underline">← Back to sign in</Link>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="label" htmlFor="email">Email</label>
                <input id="email" type="email" required className="input"
                  placeholder="you@example.com"
                  value={email} onChange={e => setEmail(e.target.value)} disabled={busy} />
              </div>
              <button type="submit" className="btn w-full" disabled={busy}>
                {busy ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending…</>
                ) : (
                  "Send reset link"
                )}
              </button>
              <div className="text-center text-sm">
                <Link to="/login" className="text-blue-600 hover:underline">← Back to sign in</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}