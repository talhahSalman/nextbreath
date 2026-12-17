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
            <rect width="64" height="64" rx="16" fill="#3AA69A" />
            <path d="M19.98 46.02A17 17 0 1 1 44.02 46.02" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M32 34L39.5 22" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="32" cy="34" r="4.5" fill="#fff" />
          </svg>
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
