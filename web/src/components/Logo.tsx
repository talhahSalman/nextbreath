export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="nbg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8FD3EE" /><stop offset=".5" stopColor="#4CC2B4" /><stop offset="1" stopColor="#2A8F85" />
        </linearGradient>
      </defs>
  <rect width="64" height="64" rx="18" fill="url(#nbg)"/>
  <ellipse cx="20" cy="10" rx="24" ry="13" fill="#fff" opacity=".16"/>
  <circle cx="50.5" cy="13.5" r="3.4" fill="#FDE68A"/>
  <path d="M32 11.5v12.5M32 24c0 3-2 4.6-4.6 5.6M32 24c0 3 2 4.6 4.6 5.6" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" fill="none"/>
  <path d="M27 27c-8.5-.5-13.5 7.5-13.5 16.5 0 4.6 2.6 7.5 6.6 7 6.4-.8 9.4-6.6 9.4-13.5V30c0-1.7-1-3-2.5-3z" fill="#fff"/>
  <path d="M37 27c8.5-.5 13.5 7.5 13.5 16.5 0 4.6-2.6 7.5-6.6 7-6.4-.8-9.4-6.6-9.4-13.5V30c0-1.7 1-3 2.5-3z" fill="#fff"/>
  <path d="M25 33c-3 3-5.5 7-6.5 12M39 33c3 3 5.5 7 6.5 12" stroke="#2A8F85" strokeWidth="1.8" strokeLinecap="round" opacity=".55" fill="none"/>
    </svg>
  );
}
