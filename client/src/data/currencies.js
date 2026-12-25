export const CURRENCIES = [
  { code: "USD", symbol: "$",    label: "USD — US Dollar" },
  { code: "EUR", symbol: "€",    label: "EUR — Euro" },
  { code: "GBP", symbol: "£",    label: "GBP — British Pound" },
  { code: "INR", symbol: "₹",    label: "INR — Indian Rupee" },
  { code: "PKR", symbol: "₨",    label: "PKR — Pakistani Rupee" },
  { code: "AED", symbol: "د.إ",  label: "AED — UAE Dirham" },
  { code: "SAR", symbol: "﷼",    label: "SAR — Saudi Riyal" },
  { code: "CAD", symbol: "C$",   label: "CAD — Canadian Dollar" },
  { code: "AUD", symbol: "A$",   label: "AUD — Australian Dollar" },
  { code: "JPY", symbol: "¥",    label: "JPY — Japanese Yen" },
  { code: "CNY", symbol: "¥",    label: "CNY — Chinese Yuan" },
  { code: "BDT", symbol: "৳",    label: "BDT — Bangladeshi Taka" },
  { code: "SGD", symbol: "S$",   label: "SGD — Singapore Dollar" },
  { code: "CHF", symbol: "CHF",  label: "CHF — Swiss Franc" },
  { code: "TRY", symbol: "₺",    label: "TRY — Turkish Lira" },
  { code: "ZAR", symbol: "R",    label: "ZAR — South African Rand" },
  { code: "BRL", symbol: "R$",   label: "BRL — Brazilian Real" },
  { code: "MXN", symbol: "MX$",  label: "MXN — Mexican Peso" }
];

export const getCurrency = (code) =>
  CURRENCIES.find(c => c.code === (code || "USD").toUpperCase()) || CURRENCIES[0];