export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#3AA69A" />
      <path d="M19.98 46.02A17 17 0 1 1 44.02 46.02" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M32 34L39.5 22" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="32" cy="34" r="4.5" fill="#fff" />
    </svg>
  );
}
