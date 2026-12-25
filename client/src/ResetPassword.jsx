import { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import api from "../api/client.js";
import { toast } from "react-hot-toast";
import { Lock, Loader2 } from "lucide-react";
import SEO from "../components/SEO.jsx";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const nav = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/auth/reset-password", { token, password });
      toast.success("Password updated — sign in with your new password.");
      nav("/login");
    } catch (ex) {
      toast.error(ex.response?.data?.error || "Could not reset password");
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return (
      <div className="container-app py-16 max-w-md">
        <div className="card text-center">
          <h1 className="text-xl font-bold">Invalid reset link</h1>
          <p className="mt-2 text-sm text-slate-600">This link is missing a token.</p>
          <Link to="/forgot-password" className="btn mt-4 inline-flex">Request a new link</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO title="Set new password — InvoiceFlow" />
      <div className="container-app py-16 max-w-md">
        <div className="card">
          <div className="flex items-center gap-3 mb-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold">Set a new password</h1>
          </div>
          <form onSubmit={submit} className="space-y-4 mt-4">
            <div>
              <label className="label" htmlFor="pw">New password</label>
              <input id="pw" type="password" required minLength={8} className="input"
                placeholder="At least 8 characters"
                value={password} onChange={e => setPassword(e.target.value)} disabled={busy} />
            </div>
            <button type="submit" className="btn w-full" disabled={busy}>
              {busy ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</>
              ) : (
                "Update password"
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}