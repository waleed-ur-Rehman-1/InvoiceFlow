export default function InvoiceIcon({ className = "h-5 w-5", ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {/* Document outline with torn bottom (invoice paper) */}
      <path d="M14 2H6a2 2 0 0 0-2 2v16l3-2 3 2 3-2 3 2 3-2 3 2V8z" />
      <path d="M14 2v6h6" />
      {/* Title bar */}
      <path d="M8 11h8" />
      {/* Line items */}
      <path d="M8 15h8" />
      <path d="M8 18h5" />
    </svg>
  );
}