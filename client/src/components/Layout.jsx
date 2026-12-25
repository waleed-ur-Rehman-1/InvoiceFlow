import { useState, useEffect, useRef } from "react";
import { NavLink, Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  FileText, Mail, Clock, LayoutTemplate, BarChart3, Users,
  CreditCard, Settings, Shield, LogOut, Menu, X, ChevronDown,
  Sparkles, Globe, Twitter, Github, Send, MapPin, Phone, ExternalLink
} from "lucide-react";

const publicLinks = [
  { to: "/invoice-generator", label: "Invoice Generator", icon: FileText },
  { to: "/invoice-templates", label: "Templates", icon: LayoutTemplate },
  { to: "/reminder-email", label: "Reminder Email", icon: Mail }
];

const toolsLinks = [
  { to: "/invoice-generator", label: "Invoice Generator", icon: FileText },
  { to: "/invoice-templates", label: "Invoice Templates", icon: LayoutTemplate },
  { to: "/reminder-email", label: "Reminder Email", icon: Mail },
  { to: "/template-generator", label: "Reminder Templates", icon: Send }
];

const mainUserLinks = [
  { to: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { to: "/invoices", label: "Invoices", icon: FileText },
  { to: "/clients", label: "Clients", icon: Users }
];

const extraUserLinks = [
  { to: "/overdue-tracker", label: "Overdue", icon: Clock },
  { to: "/recurring", label: "Recurring", icon: Clock },
  { to: "/automation", label: "Automation", icon: Mail },
  { to: "/email-logs", label: "Email logs", icon: Mail }
];

const navLinkClass = ({ isActive }) =>
  `flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100"
  }`;

function ToolsDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
        Tools <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute left-0 mt-1 w-64 rounded-lg border border-slate-200 bg-white p-1 shadow-lg z-50">
          {toolsLinks.map(l => (
            <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
              <l.icon className="h-4 w-4" /> {l.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

function UserMenu({ user, logout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handle = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  useEffect(() => {
    const handle = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="btn-ghost flex items-center gap-2">
        <div className="h-7 w-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
          {(user.name || user.email || "U")[0].toUpperCase()}
        </div>
        <span className="text-sm max-w-[140px] truncate">{user.email}</span>
        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-60 origin-top-right rounded-lg border border-slate-200 bg-white p-1 shadow-lg z-50">
          <div className="px-3 py-2 border-b border-slate-100 mb-1">
            <div className="text-xs text-slate-500">Signed in as</div>
            <div className="text-sm font-medium text-slate-900 truncate">{user.email}</div>
          </div>
          {extraUserLinks.map(l => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
              <l.icon className="h-4 w-4" /> {l.label}
            </Link>
          ))}
          <hr className="my-1 border-slate-200" />
          <Link to="/profile" onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
            <Settings className="h-4 w-4" /> Business profile
          </Link>
          <Link to="/payments" onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
            <CreditCard className="h-4 w-4" /> Payments
          </Link>
          <Link to="/reports" onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
            <BarChart3 className="h-4 w-4" /> Reports
          </Link>
          {["admin", "superadmin"].includes(user.role) && (
            <Link to="/admin" onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
              <Shield className="h-4 w-4" /> Admin
            </Link>
          )}
          <hr className="my-1 border-slate-200" />
          <button
            onClick={() => { setOpen(false); logout(); }}
            className="flex w-full items-center gap-2 rounded px-3 py-2 text-sm text-red-600 hover:bg-red-50">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="container-app flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="InvoiceFlow home">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white font-bold text-sm">IF</div>
              <span className="font-bold text-lg tracking-tight">InvoiceFlow</span>
            </Link>

            <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
              {user ? (
                <>
                  {mainUserLinks.map(l => (
                    <NavLink key={l.to} to={l.to} className={navLinkClass}>
                      <l.icon className="h-4 w-4" /> {l.label}
                    </NavLink>
                  ))}
                  <ToolsDropdown />
                  <NavLink to="/pricing" className={navLinkClass}>Pricing</NavLink>
                </>
              ) : (
                <>
                  {publicLinks.map(l => (
                    <NavLink key={l.to} to={l.to} className={navLinkClass}>
                      <l.icon className="h-4 w-4" /> {l.label}
                    </NavLink>
                  ))}
                  <NavLink to="/pricing" className={navLinkClass}>Pricing</NavLink>
                </>
              )}
            </nav>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            {user ? (
              <UserMenu user={user} logout={logout} />
            ) : (
              <>
                <Link to="/login" className="btn-ghost">Sign in</Link>
                <Link to="/register" className="btn">
                  <Sparkles className="h-4 w-4 mr-1.5" /> Get started free
                </Link>
              </>
            )}
          </div>

          <button className="lg:hidden btn-ghost" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white p-4 space-y-1">
            {user ? (
              <>
                {mainUserLinks.map(l => (
                  <NavLink key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
                    <l.icon className="h-4 w-4" /> {l.label}
                  </NavLink>
                ))}
                <div className="pt-2 pb-1 text-xs font-semibold text-slate-500 uppercase px-3">Tools</div>
                {toolsLinks.map(l => (
                  <NavLink key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
                    <l.icon className="h-4 w-4" /> {l.label}
                  </NavLink>
                ))}
                <div className="pt-2 pb-1 text-xs font-semibold text-slate-500 uppercase px-3">More</div>
                {extraUserLinks.map(l => (
                  <NavLink key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
                    <l.icon className="h-4 w-4" /> {l.label}
                  </NavLink>
                ))}
                <NavLink to="/pricing" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
                  <CreditCard className="h-4 w-4" /> Pricing
                </NavLink>
                <hr className="my-2 border-slate-200" />
                <button onClick={() => { setMobileOpen(false); logout(); }}
                  className="flex w-full items-center gap-2 rounded px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </>
            ) : (
              <>
                {publicLinks.map(l => (
                  <NavLink key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
                    <l.icon className="h-4 w-4" /> {l.label}
                  </NavLink>
                ))}
                <NavLink to="/pricing" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-100">
                  <CreditCard className="h-4 w-4" /> Pricing
                </NavLink>
                <div className="flex gap-2 pt-2">
                  <Link to="/login" className="btn-secondary flex-1" onClick={() => setMobileOpen(false)}>Sign in</Link>
                  <Link to="/register" className="btn flex-1" onClick={() => setMobileOpen(false)}>Get started</Link>
                </div>
              </>
            )}
          </div>
        )}
      </header>

      <main className="flex-1"><Outlet /></main>

      {/* Rich footer with SEO links, icons, policies */}
      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="container-app py-12">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
            {/* Brand column */}
            <div className="lg:col-span-2">
              <Link to="/" className="flex items-center gap-2 mb-3" aria-label="InvoiceFlow home">
                <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center text-white font-bold text-sm">IF</div>
                <span className="font-bold text-lg tracking-tight">InvoiceFlow</span>
              </Link>
              <p className="text-sm text-slate-600 mb-4 max-w-xs">
                Free AI-powered invoicing for freelancers, agencies and small businesses worldwide.
                Create invoices, send payment reminders, track overdue payments, and get paid faster.
              </p>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Shield className="h-3.5 w-3.5" />
                <span>TLS encrypted · bcrypt passwords · workspace isolated</span>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <a href="https://twitter.com/invoiceflow" target="_blank" rel="noopener noreferrer"
                   aria-label="Twitter" className="btn-ghost p-2">
                  <Twitter className="h-4 w-4" />
                </a>
                <a href="https://github.com/invoiceflow" target="_blank" rel="noopener noreferrer"
                   aria-label="GitHub" className="btn-ghost p-2">
                  <Github className="h-4 w-4" />
                </a>
                <a href="mailto:support@invoiceflow.app" aria-label="Email support" className="btn-ghost p-2">
                  <Mail className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Tools */}
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-blue-600" /> Tools
              </h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link to="/invoice-generator" className="hover:text-blue-600 transition">Invoice generator</Link></li>
                <li><Link to="/invoice-templates" className="hover:text-blue-600 transition">Invoice templates</Link></li>
                <li><Link to="/reminder-email" className="hover:text-blue-600 transition">Reminder email generator</Link></li>
                <li><Link to="/template-generator" className="hover:text-blue-600 transition">Payment reminder templates</Link></li>
                <li><Link to="/overdue-tracker" className="hover:text-blue-600 transition">Overdue invoice tracker</Link></li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-blue-600" /> Company
              </h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link to="/pricing" className="hover:text-blue-600 transition">Pricing</Link></li>
                <li><Link to="/faq" className="hover:text-blue-600 transition">FAQ</Link></li>
                <li><a href="/sitemap.xml" className="hover:text-blue-600 transition inline-flex items-center gap-1">Sitemap <ExternalLink className="h-3 w-3" /></a></li>
                <li><a href="/robots.txt" className="hover:text-blue-600 transition inline-flex items-center gap-1">Robots.txt <ExternalLink className="h-3 w-3" /></a></li>
                <li><a href="mailto:sales@invoiceflow.app" className="hover:text-blue-600 transition">Contact sales</a></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-blue-600" /> Legal
              </h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link to="/policy/privacy" className="hover:text-blue-600 transition">Privacy Policy</Link></li>
                <li><Link to="/policy/terms" className="hover:text-blue-600 transition">Terms of Service</Link></li>
                <li><Link to="/policy/refund" className="hover:text-blue-600 transition">Refund Policy</Link></li>
                <li><Link to="/policy/cookies" className="hover:text-blue-600 transition">Cookie Policy</Link></li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex items-center gap-4 flex-wrap">
              <span>© {year} InvoiceFlow. All rights reserved.</span>
              <span className="flex items-center gap-1">
                <CreditCard className="h-3.5 w-3.5" /> Payments securely processed by Stripe
              </span>
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <a href="mailto:support@invoiceflow.app" className="hover:text-blue-600 transition inline-flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" /> support@invoiceflow.app
              </a>
              <Link to="/policy/privacy" className="hover:text-blue-600 transition">Privacy</Link>
              <Link to="/policy/terms" className="hover:text-blue-600 transition">Terms</Link>
              <Link to="/policy/cookies" className="hover:text-blue-600 transition">Cookies</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}