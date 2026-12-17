export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#3AA69A" />
      <path d="M14 26h24a6 6 0 1 0-6-6M14 36h32a6 6 0 1 1-6 6M14 46h14" stroke="#fff" strokeWidth="4.5"
        strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
