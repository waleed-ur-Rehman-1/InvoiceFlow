export const TEMPLATES = [
  { id: "simple",       name: "Simple",       layout: "simple",       accent: "#111827", bg: "#ffffff", desc: "Clean black-and-white invoice for any business" },
  { id: "modern",       name: "Modern",       layout: "modern",       accent: "#2563eb", bg: "#ffffff", desc: "Bold color header with a standout balance due" },
  { id: "classic",      name: "Classic",      layout: "classic",      accent: "#1f2937", bg: "#ffffff", desc: "Traditional letterhead for professional firms" },
  { id: "compact",      name: "Compact",      layout: "compact",      accent: "#059669", bg: "#ffffff", desc: "Spreadsheet-style dense layout with green accents" },
  { id: "hourly",       name: "Hourly",       layout: "hourly",       accent: "#0f766e", bg: "#ffffff", desc: "Timesheet invoice billing hours by date and task" },
  { id: "proforma",     name: "Proforma",     layout: "proforma",     accent: "#d97706", bg: "#ffffff", desc: "Proforma invoice with quote-style details" },
  { id: "freelance",    name: "Freelance",    layout: "freelance",    accent: "#b45309", bg: "#ffffff", desc: "Minimalist layout built for freelancers" },
  { id: "construction", name: "Construction", layout: "construction", accent: "#14532d", bg: "#ffffff", desc: "Contractor progress billing with retention" },
  { id: "service",      name: "Service",      layout: "service",      accent: "#c2410c", bg: "#ffffff", desc: "Service invoice with clear itemization" },
  { id: "consulting",   name: "Consulting",   layout: "consulting",   accent: "#be123c", bg: "#ffffff", desc: "Consulting invoice with strategy line items" },
  { id: "sales",        name: "Sales",        layout: "sales",        accent: "#047857", bg: "#ffffff", desc: "Product sales with promo codes & shipping" },
  { id: "delivery",     name: "Delivery",     layout: "delivery",     accent: "#1d4ed8", bg: "#ffffff", desc: "Delivery / logistics invoice with tracking" },
  { id: "medical",      name: "Medical",      layout: "medical",      accent: "#15803d", bg: "#ffffff", desc: "Healthcare invoice with patient & insurance" },
  { id: "hotel",        name: "Hotel",        layout: "hotel",        accent: "#0369a1", bg: "#ffffff", desc: "Hotel stay billing with room & service charges" },
  { id: "zoho-standard",name: "Standard",     layout: "zoho",         accent: "#008060", bg: "#ffffff", desc: "Classic white paper with green accent and gateway CTA" },
  { id: "spreadsheet",  name: "Spreadsheet",  layout: "spreadsheet",  accent: "#16a34a", bg: "#ffffff", desc: "Grid-lined Excel-style invoice" },
  { id: "minimal-bw",   name: "Blank / B&W",  layout: "blank",        accent: "#000000", bg: "#ffffff", desc: "Printable form style in black & white" },
  { id: "microsoft",    name: "Corporate",    layout: "microsoft",    accent: "#ea580c", bg: "#ffffff", desc: "Corporate template with orange header" }
];

export function getTemplate(id) {
  return TEMPLATES.find(t => t.id === id) || TEMPLATES[0];
}