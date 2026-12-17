"use client";
import { motion } from "framer-motion";
import { Cigarette, Clock, TrendingUp, Wind } from "lucide-react";
import Orb from "./Orb";
import { cigarettesPerDay, levelOf, pmToAqi } from "@/lib/aqi";
import { avg, CITIES, fmtDayHour, type ModelKey } from "@/lib/format";
import type { ForecastResponse } from "@/lib/live";

type Props = { data: ForecastResponse | null; city: string; setCity: (c: string) => void;
  model: ModelKey; setModel: (m: ModelKey) => void };

function Stat({ icon, label, value, unit, sub, color }: { icon: React.ReactNode; label: string;
  value: string; unit: string; sub?: string; color?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-6">
      <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted">
        <span className="text-teal [&>svg]:h-4 [&>svg]:w-4">{icon}</span>{label}
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-5xl">{value}</span><span className="text-sm text-muted">{unit}</span>
      </div>
      {sub && (
        <div className="mt-2 flex items-center gap-2 text-sm">
          {color && <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />}
          <span className="text-muted">{sub}</span>
        </div>
      )}
    </motion.div>
  );
}

export default function Hero({ data, city, setCity, model, setModel }: Props) {
  const c = data?.cities.find((x) => x.city === city);
  const f = c ? c[model] : [];
  const next24 = f.length ? avg(f.slice(0, 8)) : null;
  const lvl = next24 != null ? levelOf(next24) : null;
  const now = c ? c.past[c.past.length - 1].pm : null;
  const peak = f.length ? f.indexOf(Math.max(...f)) : -1;
  const cigs = next24 != null ? cigarettesPerDay(next24) : null;
  const live = data && data.source !== "snapshot";

  return (
    <section id="top" className="mesh relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-12 pt-32 md:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted">
            <span className={`h-2 w-2 rounded-full ${live ? "animate-pulse bg-teal" : "bg-amber-400"}`} />
            {data ? (live ? "Live forecast" : "Saved forecast · live data unavailable") : "Loading live data…"}
            {" · 11 cities · RNN vs LSTM"}
          </div>
          <h1 className="mt-6 font-display text-6xl leading-[0.95] tracking-tight md:text-7xl">
            See tomorrow&apos;s air, <em className="text-teal">today.</em>
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted">
            72-hour smog forecasts and lung-health guidance for Pakistan, from a basic RNN and an LSTM
            trained from scratch on four years of air-quality and weather data.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <label htmlFor="city" className="sr-only">City</label>
            <select id="city" value={city} onChange={(e) => setCity(e.target.value)}
              className="glass cursor-pointer rounded-full px-5 py-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-teal/40">
              {CITIES.map((x) => <option key={x.name} value={x.name}>{x.label}</option>)}
            </select>
            <div className="glass flex rounded-full p-1 text-sm font-semibold">
              {(["rnn", "lstm"] as const).map((m) => (
                <button key={m} onClick={() => setModel(m)}
                  className={`rounded-full px-4 py-2 transition ${model === m ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>
                  {m.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid place-items-center">
          <Orb color={lvl?.color ?? "#7CC4E8"} aqi={next24 != null ? pmToAqi(next24) : null} label={lvl?.label ?? "Loading…"} />
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-4 px-6 pb-20 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<Wind />} label="Right now" value={now != null ? now.toFixed(0) : "—"} unit="µg/m³ PM2.5"
          sub={c ? `as of ${fmtDayHour(c.lastObserved)}` : undefined} />
        <Stat icon={<Clock />} label="Next 24 hours" value={next24 != null ? next24.toFixed(0) : "—"}
          unit="µg/m³ average" sub={lvl?.label} color={lvl?.color} />
        <Stat icon={<TrendingUp />} label="72-hour peak" value={peak >= 0 ? f[peak].toFixed(0) : "—"} unit="µg/m³"
          sub={peak >= 0 && c ? fmtDayHour(c.times[peak]) : undefined} />
        <Stat icon={<Cigarette />} label="Cigarette meter" value={cigs != null ? cigs.toFixed(1) : "—"}
          unit="cigarettes / day" sub="Breathing this air for 24h ≈ smoking this many" />
      </div>
    </section>
  );
}
