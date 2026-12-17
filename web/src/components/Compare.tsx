"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowLeftRight, Check, ChevronDown } from "lucide-react";
import Section from "./Section";
import ChartTooltip from "./ChartTooltip";
import Loader from "./Loader";
import { cigarettesPerDay, levelOf, pmToAqi } from "@/lib/aqi";
import { avg, CITIES, fmtDayHour, hourOf } from "@/lib/format";
import { useApp } from "@/lib/store";

function Select({ value, onChange, color }: { value: string; onChange: (v: string) => void; color: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", down); return () => document.removeEventListener("mousedown", down);
  }, []);
  const label = CITIES.find((c) => c.name === value)?.label ?? value;
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)}
        className="flex min-w-[220px] items-center gap-3 rounded-full border border-line bg-card py-2.5 pl-4 pr-3 text-sm font-semibold shadow-sm transition hover:border-teal/50 active:scale-[0.98]">
        <i className="h-3 w-3 rounded-full" style={{ background: color }} /><span className="flex-1 text-left">{label}</span>
        <ChevronDown className={`h-4 w-4 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}
            className="absolute left-0 z-40 mt-2 max-h-72 w-64 overflow-auto rounded-2xl border border-line bg-card p-1.5 shadow-[0_24px_48px_-16px_rgba(15,30,28,0.28)]">
            {CITIES.map((c) => (
              <li key={c.name}>
                <button type="button" onClick={() => { onChange(c.name); setOpen(false); }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${c.name === value ? "bg-teal/10 font-semibold" : "hover:bg-bg"}`}>
                  {c.label}<Check className={`h-4 w-4 text-teal ${c.name === value ? "opacity-100" : "opacity-0"}`} />
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

const COL_A = "#0F1E1C", COL_B = "#3AA69A";

export default function Compare() {
  const { data, city, model } = useApp();
  const [a, setA] = useState(city);
  const [b, setB] = useState(city === "Islamabad" ? "Karachi" : "Islamabad");
  if (!data) return <div className="grid min-h-[40vh] place-items-center"><Loader /></div>;
  const A = data.cities.find((c) => c.city === a), B = data.cities.find((c) => c.city === b);
  if (!A || !B) return null;

  const stats = (c: typeof A) => {
    const f = c[model], n24 = avg(f.slice(0, 8)), pk = f.indexOf(Math.max(...f));
    const day = c.times.map((t, i) => ({ t, pm: f[i] })).filter((x) => hourOf(x.t) >= 5 && hourOf(x.t) <= 20);
    const best = day.reduce((p, q) => (q.pm < p.pm ? q : p), day[0]);
    return { f, n24, lvl: levelOf(n24), aqi: pmToAqi(n24), now: c.past[c.past.length - 1].pm, peak: f[pk], peakT: c.times[pk], best };
  };
  const sa = stats(A), sb = stats(B);
  const rows = A.times.map((t, i) => ({ t, [A.label]: sa.f[i], [B.label]: sb.f[i] }));
  const cleaner = sa.n24 <= sb.n24 ? A : B, dirtier = cleaner === A ? B : A;
  const ratio = Math.max(sa.n24, sb.n24) / Math.max(1, Math.min(sa.n24, sb.n24));
  const verdict = a === b ? "Pick two different cities to compare."
    : ratio < 1.1 ? `${A.label} and ${B.label} will have very similar air over the next 24 hours.`
    : `${cleaner.label}'s air will be ${ratio.toFixed(1)}× cleaner than ${dirtier.label}'s over the next 24 hours.`;

  const Stat = ({ k, va, vb, unit = "" }: { k: string; va: string; vb: string; unit?: string }) => (
    <div className="grid grid-cols-[1fr_auto_auto] items-center gap-6 border-b border-line py-3 text-sm last:border-0">
      <span className="text-muted">{k}</span>
      <span className="w-24 text-right font-semibold tabular-nums">{va}{unit}</span>
      <span className="w-24 text-right font-semibold tabular-nums text-teal">{vb}{unit}</span>
    </div>
  );

  return (
    <Section id="compare" eyebrow="Compare" title="Two cities, side by side"
      intro={`Compare the next 72 hours for any two cities (${model.toUpperCase()} forecast).`}>
      <div className="flex flex-wrap items-center gap-3">
        <Select value={a} onChange={setA} color={COL_A} />
        <button type="button" onClick={() => { setA(b); setB(a); }} aria-label="Swap cities"
          className="grid h-10 w-10 place-items-center rounded-full border border-line bg-card text-muted transition hover:border-teal hover:text-teal active:scale-95">
          <ArrowLeftRight className="h-4 w-4" />
        </button>
        <Select value={b} onChange={setB} color={COL_B} />
      </div>
      <motion.p key={verdict} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
        className="mt-6 font-display text-2xl font-semibold md:text-3xl">{verdict}</motion.p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="glass rounded-3xl p-4 md:p-6">
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={rows} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="#E4ECEA" vertical={false} />
              <XAxis dataKey="t" tickFormatter={(t: string) => fmtDayHour(t)} interval={7} tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              <Tooltip cursor={{ stroke: "#C9D6D3", strokeDasharray: "4 4" }} content={(p: any) => (
                <ChartTooltip active={p.active} payload={p.payload} label={p.label} title={(l) => fmtDayHour(String(l))} />)} />
              <Line dataKey={A.label} name={A.label} stroke={COL_A} strokeWidth={3} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} />
              <Line dataKey={B.label} name={B.label} stroke={COL_B} strokeWidth={3} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="glass rounded-3xl px-6 py-3">
          <div className="grid grid-cols-[1fr_auto_auto] gap-6 border-b border-line pb-3 pt-2 text-xs font-semibold uppercase tracking-widest text-muted">
            <span /><span className="w-24 truncate text-right text-ink">{A.label}</span><span className="w-24 truncate text-right text-teal">{B.label}</span>
          </div>
          <Stat k="AQI (next 24h)" va={String(sa.aqi)} vb={String(sb.aqi)} />
          <Stat k="Level" va={sa.lvl.label.replace("Unhealthy for sensitive groups", "Sensitive")} vb={sb.lvl.label.replace("Unhealthy for sensitive groups", "Sensitive")} />
          <Stat k="Right now" va={sa.now.toFixed(0)} vb={sb.now.toFixed(0)} unit=" µg" />
          <Stat k="Worst hour" va={sa.peak.toFixed(0)} vb={sb.peak.toFixed(0)} unit=" µg" />
          <Stat k="Cigarettes / day" va={cigarettesPerDay(sa.n24).toFixed(1)} vb={cigarettesPerDay(sb.n24).toFixed(1)} />
          <Stat k="Best time out" va={fmtDayHour(sa.best.t)} vb={fmtDayHour(sb.best.t)} />
        </div>
      </div>
    </Section>
  );
}
