import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Layout from "./components/Layout.jsx";
import { ProtectedRoute, AdminRoute } from "./components/ProtectedRoute.jsx";

// Public pages
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import Pricing from "./pages/Pricing.jsx";
import FAQ from "./pages/FAQ.jsx";
import Policy from "./pages/Policy.jsx";

// Public tools (no auth)
import InvoiceGenerator from "./pages/InvoiceGenerator.jsx";
import InvoiceTemplates from "./pages/InvoiceTemplates.jsx";
import ReminderEmailGenerator from "./pages/ReminderEmailGenerator.jsx";
import TemplateGenerator from "./pages/TemplateGenerator.jsx";

// Authenticated pages
import Dashboard from "./pages/Dashboard.jsx";
import Invoices from "./pages/Invoices.jsx";
import InvoiceEditor from "./pages/InvoiceEditor.jsx";
import Clients from "./pages/Clients.jsx";
import Payments from "./pages/Payments.jsx";
import Reports from "./pages/Reports.jsx";
import BusinessProfile from "./pages/BusinessProfile.jsx";
import Automation from "./pages/Automation.jsx";
import OverdueTracker from "./pages/OverdueTracker.jsx";
import Recurring from "./pages/Recurring.jsx";
import EmailLogs from "./pages/EmailLogs.jsx";
import PaymentSuccess from "./pages/PaymentSuccess.jsx";

// Admin
import Admin from "./pages/Admin.jsx";

const P = ({ children }) => <ProtectedRoute>{children}</ProtectedRoute>;
const A = ({ children }) => <AdminRoute>{children}</AdminRoute>;

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route element={<Layout />}>
          {/* ---- Home = Invoice Generator ---- */}
          <Route path="/" element={<InvoiceGenerator />} />
          <Route path="/invoice-generator" element={<InvoiceGenerator />} />

          {/* ---- Auth ---- */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* ---- Public info ---- */}
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/policy/:slug" element={<Policy />} />

          {/* ---- Public tools ---- */}
          <Route path="/invoice-templates" element={<InvoiceTemplates />} />
          <Route path="/reminder-email" element={<ReminderEmailGenerator />} />
          <Route path="/template-generator" element={<TemplateGenerator />} />

          {/* ---- Authenticated ---- */}
          <Route path="/dashboard" element={<P><Dashboard /></P>} />
          <Route path="/invoices" element={<P><Invoices /></P>} />
          <Route path="/invoices/new" element={<P><InvoiceEditor /></P>} />
          <Route path="/invoices/:id" element={<P><InvoiceEditor /></P>} />
          <Route path="/clients" element={<P><Clients /></P>} />
          <Route path="/payments" element={<P><Payments /></P>} />
          <Route path="/reports" element={<P><Reports /></P>} />
          <Route path="/profile" element={<P><BusinessProfile /></P>} />
          <Route path="/automation" element={<P><Automation /></P>} />
          <Route path="/overdue-tracker" element={<P><OverdueTracker /></P>} />
          <Route path="/recurring" element={<P><Recurring /></P>} />
          <Route path="/email-logs" element={<P><EmailLogs /></P>} />
          <Route path="/payment/success" element={<P><PaymentSuccess /></P>} />

          {/* ---- Admin ---- */}
          <Route path="/admin" element={<A><Admin /></A>} />

          {/* ---- Fallback ---- */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}