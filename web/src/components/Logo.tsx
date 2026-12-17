export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#3AA69A" />
      <path d="M32 12V25.5M32 25C32 29 29.5 30 27 31M32 25C32 29 34.5 30 37 31" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><path d="M28 29C20 28 14 36 14 45C14 50 17 52 21 51C26 50 29 45 29 38V31C29 30 28.6 29 28 29Z" fill="#fff" /><path d="M36 29C44 28 50 36 50 45C50 50 47 52 43 51C38 50 35 45 35 38V31C35 30 35.4 29 36 29Z" fill="#fff" /><path d="M26.5 34C23.5 37.5 20.5 42 19.5 47M37.5 34C40.5 37.5 43.5 42 44.5 47" fill="none" stroke="#3AA69A" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
