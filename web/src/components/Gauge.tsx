"use client";
import { motion, useReducedMotion } from "framer-motion";
import { LEVELS } from "@/lib/aqi";

const START = -135, SWEEP = 270, SEG = SWEEP / LEVELS.length;
const pt = (r: number, a: number, c = 170) => {
  const rad = ((a - 90) * Math.PI) / 180;
  return [c + r * Math.cos(rad), c + r * Math.sin(rad)];
};
const arc = (r: number, a0: number, a1: number) => {
  const [x0, y0] = pt(r, a0), [x1, y1] = pt(r, a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};
const angleFor = (aqi: number) => {
  let i = LEVELS.findIndex((l) => aqi <= l.aqi[1]);
  if (i < 0) i = LEVELS.length - 1;
  const [lo, hi] = LEVELS[i].aqi;
  return START + (i + Math.min(1, Math.max(0, (aqi - lo) / (hi - lo)))) * SEG;
};

export default function Gauge({ aqi, color, label }: { aqi: number | null; color: string; label: string }) {
  const still = useReducedMotion();
  const a = aqi != null ? angleFor(aqi) : START;
  const [mx, my] = pt(140, a);
  return (
    <div className="relative h-[340px] w-[340px]">
      {!still && [0, 2].map((delay) => (
        <motion.div key={delay} className="absolute inset-[40px] rounded-full border-2" style={{ borderColor: color }}
          initial={{ scale: 0.85, opacity: 0.45 }} animate={{ scale: 1.3, opacity: 0 }}
          transition={{ duration: 4, repeat: Infinity, delay, ease: "easeOut" }} />
      ))}
      <div className="absolute inset-[52px] rounded-full bg-card shadow-[0_24px_60px_-24px_rgba(15,30,28,0.3)]" />
      <svg viewBox="0 0 340 340" className="absolute inset-0">
        {LEVELS.map((l, i) => {
          const a0 = START + i * SEG + 1.5, a1 = START + (i + 1) * SEG - 1.5;
          return <path key={l.key} d={arc(140, a0, a1)} stroke={l.color} strokeWidth={14} strokeLinecap="round"
            fill="none" opacity={aqi != null && a >= a0 ? 1 : 0.2} />;
        })}
        {aqi != null && <circle cx={mx} cy={my} r={11} fill="#fff" stroke={color} strokeWidth={5} />}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="text-[11px] uppercase tracking-[0.25em] text-muted">US AQI · next 24h</div>
          <div className="mt-2 font-display text-7xl font-bold leading-none tabular-nums">{aqi ?? "—"}</div>
          <div className="mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold text-ink"
            style={{ background: `color-mix(in oklab, ${color} 22%, white)` }}>{label}</div>
        </div>
      </div>
    </div>
  );
}
