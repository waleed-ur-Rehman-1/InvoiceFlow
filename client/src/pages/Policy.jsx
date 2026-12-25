import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/client.js";
import SEO from "../components/SEO.jsx";
import { SCHEMA } from "../components/SEO.jsx";

const SLUG_TO_TITLE = {
  privacy: "Privacy Policy",
  terms: "Terms of Service",
  refund: "Refund Policy",
  cookies: "Cookie Policy"
};

export default function Policy() {
  const { slug } = useParams();
  const [doc, setDoc] = useState(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    setDoc(null); setErr(false);
    api.get(`/policies/${slug}`).then(r => setDoc(r.data)).catch(() => setErr(true));
  }, [slug]);

  if (err) return (
    <div className="container-app py-16">
      <h1 className="text-2xl font-bold">Policy not found</h1>
      <Link to="/" className="btn-secondary mt-4 inline-flex">Back home</Link>
    </div>
  );

  if (!doc) return <div className="container-app py-16 text-slate-500">Loading…</div>;

  return (
    <>
      <SEO
  title={`${doc.title} — InvoiceFlow`}
  description={`${doc.title} for InvoiceFlow. Learn how we handle your data, billing, and usage.`}
  canonical={`/policy/${slug}`}
  jsonLds={[
    SCHEMA.organization(),
    SCHEMA.breadcrumb([
      { name: "Home", url: "/" },
      { name: doc.title, url: `/policy/${slug}` }
    ])
  ]}
/>
      <div className="container-app py-12 max-w-3xl">
        <div className="flex flex-wrap gap-2 mb-8">
          {Object.entries(SLUG_TO_TITLE).map(([s, t]) => (
            <Link key={s} to={`/policy/${s}`}
              className={`rounded-full px-3 py-1 text-sm ${s === slug ? "bg-blue-600 text-white" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"}`}>
              {t}
            </Link>
          ))}
        </div>
        <div className="card">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">{doc.title}</h1>
          {doc.updatedAt && <p className="text-sm text-slate-500 mb-6">Last updated: {new Date(doc.updatedAt).toDateString()}</p>}
          <div className="prose prose-slate max-w-none">
            {doc.content.split("\n").map((line, i) => {
              if (line.startsWith("# ")) return <h2 key={i} className="text-2xl font-bold mt-8 mb-3">{line.slice(2)}</h2>;
              if (line.startsWith("## ")) return <h3 key={i} className="text-lg font-semibold mt-6 mb-2">{line.slice(3)}</h3>;
              if (line.startsWith("- ")) return <li key={i} className="ml-5 text-slate-700">{line.slice(2)}</li>;
              if (line.trim() === "") return <div key={i} className="h-2" />;
              return <p key={i} className="text-slate-700 leading-relaxed">{line}</p>;
            })}
          </div>
        </div>
      </div>
    </>
  );
}