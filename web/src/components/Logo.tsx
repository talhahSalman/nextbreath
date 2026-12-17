export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="nbg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7CC4E8" /><stop offset="1" stopColor="#3AA69A" />
        </linearGradient>
      </defs>
  <rect width="64" height="64" rx="16" fill="url(#nbg)"/>
  <path d="M32 11v17" stroke="#fff" strokeWidth="3.5" strokeLinecap="round"/>
  <path d="M29.5 26c-9-1.5-15 6-15 16.5 0 4 2.5 6.5 6.5 6 6-.8 8.5-6 8.5-12.5z" fill="#fff"/>
  <path d="M34.5 26c9-1.5 15 6 15 16.5 0 4-2.5 6.5-6.5 6-6-.8-8.5-6-8.5-12.5z" fill="#fff" fillOpacity=".88"/>
  <path d="M28 32c-4 3.5-7.5 8-9.5 13.5" stroke="#3AA69A" strokeWidth="2" strokeLinecap="round" fill="none"/>
  <path d="M36 32c4 3.5 7.5 8 9.5 13.5" stroke="#3AA69A" strokeWidth="2" strokeLinecap="round" fill="none"/>
    </svg>
  );
}
