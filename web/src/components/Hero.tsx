"use client";
import { motion } from "framer-motion";
import { Cigarette, Clock, House, ShieldCheck, Sun, TrendingUp, Wind } from "lucide-react";
import Gauge from "./Gauge";
import { cigarettesPerDay, levelOf, maskAdvised, pmToAqi, windowsOk } from "@/lib/aqi";
import { avg, CITIES, fmtDay, fmtDayHour, hourOf, type ModelKey } from "@/lib/format";
import type { ForecastResponse } from "@/lib/live";

type Props = { data: ForecastResponse | null; city: string; setCity: (c: string) => void;
  model: ModelKey; setModel: (m: ModelKey) => void };

function Stat({ icon, label, value, unit, sub, color, i }: { icon: React.ReactNode; label: string;
  value: string; unit: string; sub?: string; color?: string; i: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i }}
      className="glass rounded-3xl p-6 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted">
        <span className="text-teal [&>svg]:h-4 [&>svg]:w-4">{icon}</span>{label}
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-5xl font-bold tabular-nums">{value}</span>
        <span className="text-sm text-muted">{unit}</span>
      </div>
      {sub && (
        <div className="mt-2 flex items-center gap-2 text-sm text-muted">
          {color && <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />}{sub}
        </div>
      )}
    </motion.div>
  );
}

function Chip({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium">
      <span className="text-teal [&>svg]:h-4 [&>svg]:w-4">{icon}</span>{children}
    </span>
  );
}

const runs = (ts: string[]) => ts.reduce<{ start: number; len: number }[]>((acc, t, i) => {
  if (i > 0 && t.slice(0, 10) === ts[i - 1].slice(0, 10)) acc[acc.length - 1].len++;
  else acc.push({ start: i, len: 1 });
  return acc;
}, []);

export default function Hero({ data, city, setCity, model, setModel }: Props) {
  const c = data?.cities.find((x) => x.city === city);
  const f = c ? c[model] : [];
  const next24 = f.length ? avg(f.slice(0, 8)) : null;
  const lvl = next24 != null ? levelOf(next24) : null;
  const now = c ? c.past[c.past.length - 1].pm : null;
  const peak = f.length ? f.indexOf(Math.max(...f)) : -1;
  const cigs = next24 != null ? cigarettesPerDay(next24) : null;
  const live = data && data.source !== "snapshot";
  const day = c ? c.times.map((t, i) => ({ t, pm: f[i] })).filter((b) => hourOf(b.t) >= 5 && hourOf(b.t) <= 20) : [];
  const best = day.length ? day.reduce((a, b) => (b.pm < a.pm ? b : a)) : null;

  return (
    <section id="top" className="mesh relative overflow-hidden">
      <div className="blob left-[-80px] top-28 h-80 w-80 bg-sky" />
      <div className="blob right-[-100px] top-8 h-96 w-96 bg-teal" style={{ animationDelay: "-8s" }} />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-12 pt-32 md:grid-cols-[1.15fr_1fr]">
        <div>
          <div className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-muted">
            <span className={`h-2 w-2 rounded-full ${live ? "animate-pulse bg-teal" : "bg-amber-400"}`} />
            {data ? (live ? `Live · updated ${c ? fmtDayHour(c.lastObserved) : ""}` : "Showing saved forecast") : "Fetching live air data…"}
            {" · 11 cities"}
          </div>
          <h1 className="mt-6 font-display text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl">
            Know your air before you <span className="text-gradient">breathe it.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
            NextBreath forecasts smog <b className="text-ink">72 hours ahead</b> for 11 cities across Pakistan and turns it
            into simple advice: when to wear a mask, when to stay in, and when it&apos;s safe to step out.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <label htmlFor="city" className="sr-only">City</label>
            <select id="city" value={city} onChange={(e) => setCity(e.target.value)}
              className="glass cursor-pointer rounded-full px-5 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-teal/40">
              {CITIES.map((x) => <option key={x.name} value={x.name}>{x.label}</option>)}
            </select>
            <div className="glass flex rounded-full p-1 text-sm font-semibold" role="group" aria-label="Model">
              {(["rnn", "lstm"] as const).map((m) => (
                <button key={m} onClick={() => setModel(m)} aria-pressed={model === m}
                  className={`rounded-full px-4 py-2 transition ${model === m ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>
                  {m.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {next24 != null && (
            <div className="mt-6 flex flex-wrap gap-2">
              <Chip icon={<ShieldCheck />}>{maskAdvised(next24, false) ? "Mask up outdoors" : "No mask needed"}</Chip>
              <Chip icon={<House />}>{windowsOk(next24) ? "Fine to open windows" : "Keep windows closed"}</Chip>
              {best && <Chip icon={<Sun />}>Best time out: {fmtDayHour(best.t)}</Chip>}
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-6">
          <Gauge aqi={next24 != null ? pmToAqi(next24) : null} color={lvl?.color ?? "#7CC4E8"} label={lvl?.label ?? "Loading…"} />
          {c && (
            <div className="glass w-full max-w-sm rounded-2xl p-4">
              <div className="mb-2 flex justify-between text-xs font-semibold uppercase tracking-widest text-muted">
                <span>Next 72 hours</span><span>{model.toUpperCase()}</span>
              </div>
              <div className="grid grid-cols-24 gap-[3px]">
                {f.map((pm, i) => (
                  <div key={i} title={`${fmtDayHour(c.times[i])}: ${pm.toFixed(0)} µg/m³`}
                    className="h-7 rounded-[4px]" style={{ background: levelOf(pm).color }} />
                ))}
              </div>
              <div className="mt-2 grid grid-cols-24 text-[11px] text-muted">
                {runs(c.times).map((r) => (
                  <span key={r.start} className="truncate" style={{ gridColumn: `span ${r.len}` }}>
                    {r.len >= 3 ? fmtDay(c.times[r.start]) : ""}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="relative mx-auto grid max-w-6xl gap-4 px-6 pb-20 sm:grid-cols-2 lg:grid-cols-4">
        <Stat i={0} icon={<Wind />} label="Right now" value={now != null ? now.toFixed(0) : "—"} unit="µg/m³"
          sub={c ? `PM2.5 measured ${fmtDayHour(c.lastObserved)}` : undefined} />
        <Stat i={1} icon={<Clock />} label="Next 24 hours" value={next24 != null ? next24.toFixed(0) : "—"}
          unit="µg/m³ avg" sub={lvl?.label} color={lvl?.color} />
        <Stat i={2} icon={<TrendingUp />} label="Worst hour ahead" value={peak >= 0 ? f[peak].toFixed(0) : "—"} unit="µg/m³"
          sub={peak >= 0 && c ? fmtDayHour(c.times[peak]) : undefined} />
        <Stat i={3} icon={<Cigarette />} label="Cigarette meter" value={cigs != null ? cigs.toFixed(1) : "—"}
          unit="cigarettes" sub="A day in this air ≈ smoking this many" />
      </div>
    </section>
  );
}
