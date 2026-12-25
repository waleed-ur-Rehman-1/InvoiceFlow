import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import api from "../api/client.js";
import { CheckCircle2, Loader2 } from "lucide-react";

const PLAN_COPY = {
  pro: {
    label: "Pro",
    title: "You're on Pro 🎉",
    body: "Unlimited clients, automated reminders, and advanced analytics are now active. Manage your billing anytime."
  },
  business: {
    label: "Business",
    title: "You're on Business 🎉",
    body: "3 team seats, white-label PDFs, API access, and priority chat support are now active. Manage your billing anytime."
  }
};

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const [status, setStatus] = useState("verifying");
  const [plan, setPlan] = useState("pro");
  const [cycle, setCycle] = useState("monthly");

  useEffect(() => {
    if (!sessionId) { setStatus("missing"); return; }
    api.get(`/subscriptions/verify?sessionId=${sessionId}`)
      .then(r => {
        setPlan(r.data.plan || "pro");
        setCycle(r.data.cycle || "monthly");
        setStatus(r.data.paid ? "paid" : "pending");
      })
      .catch(() => setStatus("error"));
  }, [sessionId]);

  const copy = PLAN_COPY[plan] || PLAN_COPY.pro;

  return (
    <div className="container-app py-20 max-w-lg mx-auto text-center">
      {status === "verifying" && (
        <>
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold">Confirming your payment…</h1>
          <p className="mt-2 text-sm text-slate-500">Talking to Stripe. Usually takes a second.</p>
        </>
      )}

      {status === "paid" && (
        <>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-9 w-9 text-green-600" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">{copy.title}</h1>
          <p className="mt-3 text-slate-600">{copy.body}</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
            {copy.label} · {cycle === "yearly" ? "Yearly" : "Monthly"} billing
          </div>
          <div className="mt-8 flex justify-center gap-3">
            <Link to="/dashboard" className="btn">Go to dashboard</Link>
            <Link to="/pricing" className="btn-secondary">View plan</Link>
          </div>
        </>
      )}

      {status === "pending" && (
        <>
          <Loader2 className="h-12 w-12 animate-spin text-yellow-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold">Payment still processing</h1>
          <p className="mt-3 text-slate-600">
            Stripe will email you when it clears. Usually within a minute.
            Refresh this page in a moment.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => window.location.reload()} className="btn">Refresh</button>
            <Link to="/dashboard" className="btn-secondary">Go to dashboard</Link>
          </div>
        </>
      )}

      {status === "missing" && (
        <>
          <h1 className="text-2xl font-bold">Missing session</h1>
          <p className="mt-3 text-slate-600">We couldn't find that checkout session.</p>
          <Link to="/pricing" className="btn mt-6">Back to pricing</Link>
        </>
      )}

      {status === "error" && (
        <>
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="mt-3 text-slate-600">
            We couldn't verify the payment. If you were charged, email{" "}
            <a href="mailto:support@invoiceflow.app" className="text-blue-600 hover:underline">
              support@invoiceflow.app
            </a>{" "}
            and we'll sort it out.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => window.location.reload()} className="btn">Try again</button>
            <Link to="/pricing" className="btn-secondary">Back to pricing</Link>
          </div>
        </>
      )}
    </div>
  );
}