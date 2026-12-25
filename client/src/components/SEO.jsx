import { Helmet } from "react-helmet-async";

const SITE_NAME = "InvoiceFlow";
const BASE_URL = "http://localhost:5173";
const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image.png`;

export default function SEO({
  title,
  description,
  keywords,
  canonical,
  robots = "index, follow",
  image,
  type = "website",
  jsonLd,
  jsonLds = [],
  noIndex = false
}) {
  const fullTitle = title?.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const canonUrl = canonical
    ? (canonical.startsWith("http") ? canonical : `${BASE_URL}${canonical}`)
    : BASE_URL;
  const ogImage = image || DEFAULT_OG_IMAGE;
  const robotsFinal = noIndex ? "noindex, nofollow" : robots;

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": SITE_NAME,
    "url": BASE_URL,
    "inLanguage": "en",
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${BASE_URL}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };

  const allSchemas = [...jsonLds];
  if (jsonLd) allSchemas.push(jsonLd);

  return (
    <Helmet prioritizeSeoTags>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="author" content={SITE_NAME} />
      <meta name="robots" content={robotsFinal} />
      <link rel="canonical" href={canonUrl} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:url" content={canonUrl} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content="en_US" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={ogImage} />

      {/* Structured data */}
      <script type="application/ld+json">{JSON.stringify(websiteSchema)}</script>
      {allSchemas.map((schema, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(schema)}</script>
      ))}
    </Helmet>
  );
}

export const SCHEMA = {
  organization: () => ({
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "InvoiceFlow",
    "url": "http://localhost:5173",
    "logo": "http://localhost:5173/favicon.svg",
    "sameAs": [
      "https://twitter.com/invoiceflow",
      "https://github.com/invoiceflow"
    ],
    "contactPoint": [{
      "@type": "ContactPoint",
      "email": "support@invoiceflow.app",
      "contactType": "customer support",
      "availableLanguage": ["English"]
    }]
  }),

  softwareApp: () => ({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "InvoiceFlow",
    "applicationCategory": "BusinessApplication",
    "operatingSystem": "Web",
    "url": "http://localhost:5173/",
    "description": "Free AI invoice generator with 18+ templates, multi-currency support, and automated payment reminders.",
    "offers": [
      { "@type": "Offer", "price": "0", "priceCurrency": "USD", "name": "Free" },
      { "@type": "Offer", "price": "19", "priceCurrency": "USD", "name": "Pro Monthly" },
      { "@type": "Offer", "price": "190", "priceCurrency": "USD", "name": "Pro Yearly" },
      { "@type": "Offer", "price": "49", "priceCurrency": "USD", "name": "Business Monthly" },
      { "@type": "Offer", "price": "490", "priceCurrency": "USD", "name": "Business Yearly" }
    ],
    "featureList": [
      "AI invoice scanner (PDF, Word, image)",
      "18+ invoice templates",
      "Multi-currency (USD, INR, PKR, EUR, GBP, AED, SAR and more)",
      "Live preview",
      "PDF download",
      "Automated payment reminders",
      "Recurring invoices",
      "Client management",
      "Payment tracking"
    ]
  }),

  faqPage: (faqs) => ({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a
      }
    }))
  }),

  breadcrumb: (items) => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((it, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "name": it.name,
      "item": it.url.startsWith("http") ? it.url : `${BASE_URL}${it.url}`
    }))
  }),

  howTo: (name, steps) => ({
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": name,
    "step": steps.map((s, i) => ({
      "@type": "HowToStep",
      "position": i + 1,
      "name": s.name,
      "text": s.text
    }))
  })
};