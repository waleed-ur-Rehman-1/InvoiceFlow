export default function InvoiceLogo({ className = "h-12 w-12", ...props }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="invoiceLogoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
        <linearGradient id="invoicePaperGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f1f5f9" />
        </linearGradient>
      </defs>

      {/* Rounded square background */}
      <rect width="48" height="48" rx="12" fill="url(#invoiceLogoGrad)" />

      {/* Subtle glow */}
      <circle cx="38" cy="10" r="12" fill="#ffffff" fillOpacity="0.12" />

      {/* Invoice paper with torn bottom edge */}
      <path
        d="M14 11h20v26l-3.33-2.5L27.33 37 24 34.5 20.67 37 17.33 34.5 14 37V11z"
        fill="url(#invoicePaperGrad)"
      />

      {/* Title bar */}
      <rect x="17" y="15" width="14" height="2" rx="1" fill="#2563eb" />

      {/* Line items */}
      <rect x="17" y="20" width="14" height="1.5" rx="0.75" fill="#94a3b8" />
      <rect x="17" y="23.5" width="10" height="1.5" rx="0.75" fill="#94a3b8" />

      {/* Total pill */}
      <rect x="17" y="28" width="14" height="3" rx="1.5" fill="#7c3aed" fillOpacity="0.9" />
    </svg>
  );
}