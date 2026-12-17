"use client";
import { motion, useReducedMotion } from "framer-motion";

export default function Orb({ color, aqi, label }: { color: string; aqi: number | null; label: string }) {
  const still = useReducedMotion();
  const breathe = still ? {} : { scale: [0.94, 1.05, 0.94] };
  const t = { duration: 8, repeat: Infinity, ease: "easeInOut" as const };
  return (
    <div className="relative grid place-items-center h-[300px] w-[300px] md:h-[380px] md:w-[380px]">
      <motion.div className="absolute inset-0 rounded-full blur-3xl" style={{ background: color, opacity: 0.35 }}
        animate={breathe} transition={t} />
      <motion.div className="absolute inset-[12%] rounded-full shadow-2xl"
        style={{ background: `radial-gradient(circle at 40% 35%, #ffffff 0%, #ffffff 30%, ${color} 75%, ${color} 100%)` }}
        animate={breathe} transition={t} />
      <div className="relative text-center text-ink">
        <div className="text-[11px] uppercase tracking-[0.25em] text-muted">US AQI · next 24h</div>
        <div className="font-display text-8xl leading-none mt-2">{aqi ?? "—"}</div>
        <div className="mt-2 text-sm font-semibold">{label}</div>
      </div>
    </div>
  );
}
