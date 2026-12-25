import { Link } from "react-router-dom";
import { FileText, Mail, Clock, LayoutTemplate, CheckCircle2, Sparkles, ArrowRight } from "lucide-react";
import SEO from "../components/SEO.jsx";

const TOOLS = [
  { to: "/invoice-generator", icon: FileText, title: "Free Invoice Generator", desc: "Create professional PDF invoices in seconds. No signup." },
  { to: "/reminder-email", icon: Mail, title: "Reminder Email Generator", desc: "Professional payment reminder emails in any tone." },
  { to: "/overdue-tracker", icon: Clock, title: "Overdue Invoice Tracker", desc: "See every unpaid invoice, aging buckets, and follow up." },
  { to: "/template-generator", icon: LayoutTemplate, title: "Reminder Templates", desc: "15 ready-to-use templates for every collection stage." }
];

export default function Landing() {
  return (
    <>
      <SEO title="InvoiceFlow — Free Invoice Generator, Reminder Emails & Overdue Tracker" description="Free invoice generator, payment reminder emails, overdue tracker, and templates. Built for freelancers, agencies, and small businesses." canonical="http://localhost:5173/" />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-blue-50 via-white to-white" />
        <div className="container-app py-20 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm font-medium text-blue-700 mb-6">
            <Sparkles className="h-4 w-4" /> Free tools — no signup required
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto">
            Invoice. Remind. Get paid.<br />
            <span className="text-blue-600">All in one place.</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto">
            Free tools for freelancers and agencies — create invoices, send reminder emails, track overdue payments, and manage clients.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link to="/invoice-generator" className="btn text-base px-6 py-3">
              Create free invoice <ArrowRight className="ml-1.5 h-4 w-4"/>
            </Link>
            <Link to="/register" className="btn-secondary text-base px-6 py-3">
              Start free account
            </Link>
          </div>
          <div className="mt-6 text-sm text-slate-500">
            No credit card required · Free forever plan · Cancel anytime
          </div>
        </div>
      </section>

      {/* Tools grid */}
      <section className="container-app py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Four free tools. One login.</h2>
          <p className="mt-3 text-lg text-slate-600">Everything you need to run a service business — free.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map(t => (
            <Link key={t.to} to={t.to} className="card hover:shadow-lg hover:-translate-y-0.5 transition group">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600 mb-4 group-hover:bg-blue-100 transition">
                <t.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-900">{t.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{t.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-slate-900 text-white py-20">
        <div className="container-app">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight">Built for the way freelancers actually work.</h2>
            <p className="mt-3 text-lg text-slate-300">Automated reminders, recurring invoices, client management, analytics — everything Pro users need.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { t: "Automated reminders", d: "BullMQ-powered schedules send polite, firm, or final-notice emails on autopilot. Stops the instant an invoice is paid." },
              { t: "Payment tracking", d: "Full and partial payments. Every balance recalculated in real time. Aging buckets for overdue." },
              { t: "Client management", d: "Store clients once. Attach to invoices. Track outstanding balance per client automatically." },
              { t: "Smart invoicing", d: "10 templates, tax + discount + shipping, multi-currency, custom logo, shareable public links." },
              { t: "Reports & analytics", d: "Monthly, yearly, client-wise revenue. Collection rate. Payment method breakdown." },
              { t: "Secure by default", d: "TLS, bcrypt passwords, workspace isolation, Stripe for payments. Your data belongs to you." }
            ].map(f => (
              <div key={f.t} className="rounded-xl border border-slate-800 bg-slate-800/50 p-6">
                <CheckCircle2 className="h-6 w-6 text-blue-400 mb-3" />
                <h3 className="font-semibold text-white">{f.t}</h3>
                <p className="mt-2 text-sm text-slate-300">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-app py-20 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">Ready to stop chasing payments?</h2>
        <p className="mt-3 text-lg text-slate-600">Start free. Upgrade only when you outgrow it.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/register" className="btn text-base px-6 py-3">Create free account</Link>
          <Link to="/pricing" className="btn-secondary text-base px-6 py-3">See pricing</Link>
        </div>
      </section>
    </>
  );
}