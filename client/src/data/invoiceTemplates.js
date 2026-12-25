export const INVOICE_TEMPLATES = [
  { id: "zoho-standard", name: "Standard",     category: "Classic",      accent: "#008060", layout: "zoho",        desc: "Clean white paper, green accent, payment gateway CTA" },
  { id: "simple",        name: "Simple",       category: "Classic",      accent: "#111827", layout: "simple",      desc: "Clean black-and-white invoice for any business" },
  { id: "modern",        name: "Modern",       category: "Modern",       accent: "#2563eb", layout: "modern",      desc: "Bold color header with a standout balance due" },
  { id: "classic",       name: "Classic",      category: "Classic",      accent: "#1f2937", layout: "classic",     desc: "Traditional letterhead for professional firms" },
  { id: "compact",       name: "Compact",      category: "Spreadsheet",  accent: "#059669", layout: "compact",     desc: "Dense compact layout, great for long item lists" },
  { id: "spreadsheet",   name: "Spreadsheet",  category: "Spreadsheet",  accent: "#16a34a", layout: "spreadsheet", desc: "Grid-lined Excel-style invoice" },
  { id: "hourly",        name: "Hourly",       category: "Time-based",   accent: "#0f766e", layout: "hourly",      desc: "Timesheet invoice billing hours by date and task" },
  { id: "proforma",      name: "Proforma",     category: "Quote",        accent: "#d97706", layout: "proforma",    desc: "Proforma invoice with quote-style details" },
  { id: "freelance",     name: "Freelance",    category: "Freelancer",   accent: "#b45309", layout: "freelance",   desc: "Minimalist bold layout for freelancers" },
  { id: "construction",  name: "Construction", category: "Contractor",   accent: "#14532d", layout: "construction",desc: "Contractor progress billing with retention" },
  { id: "service",       name: "Service",      category: "Service",      accent: "#c2410c", layout: "service",     desc: "Service invoice with clear itemization" },
  { id: "consulting",    name: "Consulting",   category: "Service",      accent: "#be123c", layout: "consulting",  desc: "Consulting invoice with strategy line items" },
  { id: "sales",         name: "Sales",        category: "Sales",        accent: "#047857", layout: "sales",       desc: "Product sales with promo codes and shipping" },
  { id: "delivery",      name: "Delivery",     category: "Logistics",    accent: "#1d4ed8", layout: "delivery",    desc: "Delivery / logistics invoice with tracking" },
  { id: "medical",       name: "Medical",      category: "Healthcare",   accent: "#15803d", layout: "medical",     desc: "Healthcare invoice with patient and insurance" },
  { id: "hotel",         name: "Hotel",        category: "Hospitality",  accent: "#0369a1", layout: "hotel",       desc: "Hotel stay billing with room and services" },
  { id: "microsoft",     name: "Corporate",    category: "Classic",      accent: "#ea580c", layout: "microsoft",   desc: "Corporate template with bold orange header" },
  { id: "minimal-bw",    name: "Blank / B&W",  category: "Classic",      accent: "#000000", layout: "blank",       desc: "Printable black-and-white form style" }
];

export function getInvoiceTemplate(id) {
  return INVOICE_TEMPLATES.find(t => t.id === id) || INVOICE_TEMPLATES[0];
}