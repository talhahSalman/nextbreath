"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Cigarette, Clock, House, ShieldCheck, Sun, TrendingUp, Wind } from "lucide-react";
import Gauge from "./Gauge";
import CityPicker from "./CityPicker";
import ModelToggle from "./ModelToggle";
import Loader from "./Loader";
import { cigarettesPerDay, levelOf, maskAdvised, pmToAqi, windowsOk } from "@/lib/aqi";
import { avg, fmtDay, fmtDayHour, hourOf } from "@/lib/format";
import { useApp } from "@/lib/store";

const runs = (ts: string[]) => ts.reduce<{ start: number; len: number }[]>((acc, t, i) => {
  if (i > 0 && t.slice(0, 10) === ts[i - 1].slice(0, 10)) acc[acc.length - 1].len++;
  else acc.push({ start: i, len: 1 });
  return acc;
}, []);

function Stat({ icon, label, value, unit, sub, color, i }: { icon: React.ReactNode; label: string;
  value: string; unit: string; sub?: string; color?: string; i: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 * i }}
      className="glass card-hover rounded-3xl p-6">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted">
        <span className="text-teal [&>svg]:h-4 [&>svg]:w-4">{icon}</span>{label}
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-5xl font-bold tabular-nums">{value}</span>
        <span className="text-sm text-muted">{unit}</span>
      </div>
      {sub && <div className="mt-2 flex items-center gap-2 text-sm text-muted">
        {color && <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />}{sub}</div>}
    </motion.div>
  );
}

const Chip = ({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-medium">
    <span className="text-teal [&>svg]:h-4 [&>svg]:w-4">{icon}</span>{children}
  </span>
);

export default function Hero() {
  const { data, current: c, model } = useApp();
  if (!data || !c) return <section className="grid min-h-[88vh] place-items-center pt-24"><Loader /></section>;
  const f = c[model];
  const next24 = avg(f.slice(0, 8));
  const lvl = levelOf(next24);
  const now = c.past[c.past.length - 1].pm;
  const peak = f.indexOf(Math.max(...f));
  const day = c.times.map((t, i) => ({ t, pm: f[i] })).filter((b) => hourOf(b.t) >= 5 && hourOf(b.t) <= 20);
  const best = day.length ? day.reduce((a, b) => (b.pm < a.pm ? b : a)) : null;
  const live = data.source !== "snapshot";

  return (
    <section id="top" className="relative">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-12 pt-32 md:grid-cols-[1.15fr_1fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-1.5 text-xs font-medium text-muted">
            <span className={`h-2 w-2 rounded-full ${live ? "animate-pulse bg-teal" : "bg-amber-400"}`} />
            {live ? `Live · updated ${fmtDayHour(c.lastObserved)}` : "Showing saved forecast"} · 41 cities
          </div>
          <h1 className="mt-6 font-display text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl">
            Know your air before you <span className="text-teal">breathe it.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
            NextBreath forecasts smog <b className="text-ink">72 hours ahead</b> for 41 cities across Pakistan and turns it
            into simple advice: when to wear a mask, when to stay in, and when it&apos;s safe to step out.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3"><CityPicker /><ModelToggle /></div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Chip icon={<ShieldCheck />}>{maskAdvised(next24, false) ? "Mask up outdoors" : "No mask needed"}</Chip>
            <Chip icon={<House />}>{windowsOk(next24) ? "Fine to open windows" : "Keep windows closed"}</Chip>
            {best && <Chip icon={<Sun />}>Best time out: {fmtDayHour(best.t)}</Chip>}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/forecast" className="btn-primary">Full 72-hour forecast <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/models" className="btn-ghost">Compare the models</Link>
          </div>
        </div>

        <div className="flex flex-col items-center gap-6">
          <Gauge aqi={pmToAqi(next24)} color={lvl.color} label={lvl.label} />
          <div className="glass w-full max-w-sm rounded-2xl p-4">
            <div className="mb-2 flex justify-between text-xs font-semibold uppercase tracking-widest text-muted">
              <span>Next 72 hours</span><span>{model.toUpperCase()}</span>
            </div>
            <div className="grid grid-cols-24 gap-[3px]">
              {f.map((pm, i) => (
                <div key={i} title={`${fmtDayHour(c.times[i])}: ${pm.toFixed(0)} µg/m³`}
                  className="h-7 rounded-[4px] transition-transform hover:scale-y-110" style={{ background: levelOf(pm).color }} />
              ))}
            </div>
            <div className="mt-2 grid grid-cols-24 text-[11px] text-muted">
              {runs(c.times).map((r) => (
                <span key={r.start} className="truncate" style={{ gridColumn: `span ${r.len}` }}>{r.len >= 3 ? fmtDay(c.times[r.start]) : ""}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-4 px-6 pb-16 sm:grid-cols-2 lg:grid-cols-4">
        <Stat i={0} icon={<Wind />} label="Right now" value={now.toFixed(0)} unit="µg/m³" sub={`Latest CAMS reading · ${fmtDayHour(c.lastObserved)}`} />
        <Stat i={1} icon={<Clock />} label="Next 24 hours" value={next24.toFixed(0)} unit="µg/m³ avg" sub={lvl.label} color={lvl.color} />
        <Stat i={2} icon={<TrendingUp />} label="Worst hour ahead" value={f[peak].toFixed(0)} unit="µg/m³" sub={fmtDayHour(c.times[peak])} />
        <Stat i={3} icon={<Cigarette />} label="Cigarette meter" value={cigarettesPerDay(next24).toFixed(1)} unit="cigarettes" sub="A day in this air ≈ smoking this many" />
      </div>
    </section>
  );
}
