import { ImageResponse } from "next/og";

export const alt = "NextBreath · Know your air before you breathe it";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LEVELS = ["#6CCB8E", "#F2C94C", "#F2994A", "#EB6A6A", "#9B6ADB", "#8E3B46"];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%",
        background: "#F6F9F8", padding: "72px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="64" height="64" viewBox="0 0 64 64">
            <rect width="64" height="64" rx="16" fill="#3AA69A" /><path d="M32 12V25.5M32 25C32 29 29.5 30 27 31M32 25C32 29 34.5 30 37 31" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><path d="M28 29C20 28 14 36 14 45C14 50 17 52 21 51C26 50 29 45 29 38V31C29 30 28.6 29 28 29Z" fill="#fff" /><path d="M36 29C44 28 50 36 50 45C50 50 47 52 43 51C38 50 35 45 35 38V31C35 30 35.4 29 36 29Z" fill="#fff" /><path d="M26.5 34C23.5 37.5 20.5 42 19.5 47M37.5 34C40.5 37.5 43.5 42 44.5 47" fill="none" stroke="#3AA69A" strokeWidth="1.8" strokeLinecap="round" /></svg>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700, color: "#0F1E1C" }}>
            Next<span style={{ color: "#3AA69A" }}>Breath</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 80, fontWeight: 800, color: "#0F1E1C", lineHeight: 1.05, letterSpacing: -2 }}>
            Know your air before you breathe it.
          </div>
          <div style={{ display: "flex", fontSize: 32, color: "#5B6B68", marginTop: 28 }}>
            Live 72-hour smog forecasts for Pakistan · RNN vs LSTM
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {LEVELS.map((c) => <div key={c} style={{ width: 120, height: 14, borderRadius: 7, background: c }} />)}
          <div style={{ display: "flex", marginLeft: 20, fontSize: 26, color: "#5B6B68" }}>nextbreath.vercel.app</div>
        </div>
      </div>
    ),
    size,
  );
}
