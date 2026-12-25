export const CURRENCIES = {
  USD: { code: "USD", symbol: "$",    pdf: "$",    name: "US Dollar" },
  EUR: { code: "EUR", symbol: "€",    pdf: "€",    name: "Euro" },
  GBP: { code: "GBP", symbol: "£",    pdf: "£",    name: "British Pound" },
  INR: { code: "INR", symbol: "₹",    pdf: "Rs. ", name: "Indian Rupee" },
  PKR: { code: "PKR", symbol: "₨",    pdf: "Rs. ", name: "Pakistani Rupee" },
  AED: { code: "AED", symbol: "د.إ",  pdf: "AED ", name: "UAE Dirham" },
  SAR: { code: "SAR", symbol: "﷼",    pdf: "SAR ", name: "Saudi Riyal" },
  CAD: { code: "CAD", symbol: "C$",   pdf: "C$",   name: "Canadian Dollar" },
  AUD: { code: "AUD", symbol: "A$",   pdf: "A$",   name: "Australian Dollar" },
  JPY: { code: "JPY", symbol: "¥",    pdf: "¥",    name: "Japanese Yen" },
  CNY: { code: "CNY", symbol: "¥",    pdf: "¥",    name: "Chinese Yuan" },
  BDT: { code: "BDT", symbol: "৳",    pdf: "BDT ", name: "Bangladeshi Taka" },
  SGD: { code: "SGD", symbol: "S$",   pdf: "S$",   name: "Singapore Dollar" },
  CHF: { code: "CHF", symbol: "CHF ", pdf: "CHF ", name: "Swiss Franc" },
  TRY: { code: "TRY", symbol: "₺",    pdf: "TRY ", name: "Turkish Lira" },
  ZAR: { code: "ZAR", symbol: "R",    pdf: "R",    name: "South African Rand" },
  BRL: { code: "BRL", symbol: "R$",   pdf: "R$",   name: "Brazilian Real" },
  MXN: { code: "MXN", symbol: "MX$",  pdf: "MX$",  name: "Mexican Peso" }
};

export function currencyMeta(code) {
  return CURRENCIES[(code || "USD").toUpperCase()] || CURRENCIES.USD;
}

export function pdfCurrency(code) {
  const m = currencyMeta(code);
  return m.pdf || m.symbol || `${m.code} `;
}