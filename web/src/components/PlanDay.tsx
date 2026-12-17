"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Bike, Footprints, House, Moon, School, ShoppingBag } from "lucide-react";
import Section from "./Section";
import Loader from "./Loader";
import { levelOf } from "@/lib/aqi";
import { fmtDayHour, hourOf } from "@/lib/format";
import { useApp } from "@/lib/store";

const ACTS = [
  { key: "walk", label: "Morning walk", icon: <Footprints />, hours: [5, 8, 11], limit: 35.4 },
  { key: "sports", label: "Running & sports", icon: <Bike />, hours: [5, 8, 11, 14, 17, 20], limit: 35.4 },
  { key: "school", label: "School run", icon: <School />, hours: [8, 14], limit: 55.4 },
  { key: "windows", label: "Air out the house", icon: <House />, hours: [2, 5, 8, 11, 14, 17, 20, 23], limit: 35.4 },
  { key: "errands", label: "Errands & shopping", icon: <ShoppingBag />, hours: [8, 11, 14, 17, 20], limit: 55.4 },
  { key: "evening", label: "Evening stroll", icon: <Moon />, hours: [17, 20], limit: 35.4 },
];

export default function PlanDay() {
  const { current: c, model } = useApp();
  const [act, setAct] = useState("walk");
  if (!c) return <div className="grid min-h-[30vh] place-items-center"><Loader /></div>;
  const a = ACTS.find((x) => x.key === act)!;
  const slots = c.times.map((t, i) => ({ t, pm: c[model][i] })).filter((s) => a.hours.includes(hourOf(s.t)));
  const sorted = [...slots].sort((x, y) => x.pm - y.pm);
  const best = sorted[0], backups = sorted.slice(1, 3), avoid = sorted.slice(-2).reverse();
  const ok = best && best.pm <= a.limit;
  const lv = best ? levelOf(best.pm) : null;

  return (
    <Section id="plan" eyebrow="Plan my day" title="When should I go out?"
      intro={`Pick an activity. We'll find the cleanest time for it in ${c.label} over the next 3 days (${model.toUpperCase()} forecast).`}>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {ACTS.map((x) => (
          <button key={x.key} type="button" onClick={() => setAct(x.key)}
            className={`flex flex-col items-start gap-3 rounded-2xl border p-4 text-left text-sm font-semibold transition active:scale-[0.97] [&>span>svg]:h-5 [&>span>svg]:w-5 ${act === x.key ? "border-ink bg-ink text-white" : "border-line bg-card hover:-translate-y-0.5 hover:border-teal/50"}`}>
            <span className={act === x.key ? "text-white" : "text-teal"}>{x.icon}</span>{x.label}
          </button>
        ))}
      </div>

      {best && lv && (
        <motion.div key={act + c.city + model} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="mt-6 grid gap-6 md:grid-cols-[1.3fr_1fr]">
          <div className="glass rounded-3xl p-8">
            <div className="text-xs font-semibold uppercase tracking-widest text-muted">{ok ? "Best time" : "Least bad time"}</div>
            <div className="mt-2 font-display text-4xl font-bold md:text-5xl">{fmtDayHour(best.t)}</div>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold"
              style={{ background: `color-mix(in oklab, ${lv.color} 22%, white)` }}>
              <span className="h-2 w-2 rounded-full" style={{ background: lv.color }} />{best.pm.toFixed(0)} µg/m³ · {lv.label}
            </div>
            <p className="mt-5 leading-relaxed text-muted">
              {ok ? `That's the cleanest ${a.label.toLowerCase()} window in the next 72 hours. Enjoy it!`
                : `No slot in the next 3 days is clean enough for this. If you must go, choose this time, keep it short and wear an N95 mask.`}
            </p>
          </div>
          <div className="glass rounded-3xl p-6">
            <div className="text-xs font-semibold uppercase tracking-widest text-muted">Backup options</div>
            {backups.map((s) => (
              <div key={s.t} className="mt-3 flex items-center justify-between rounded-xl bg-bg px-4 py-3 text-sm">
                <span className="font-semibold">{fmtDayHour(s.t)}</span>
                <span className="flex items-center gap-2 tabular-nums text-muted"><i className="h-2 w-2 rounded-full" style={{ background: levelOf(s.pm).color }} />{s.pm.toFixed(0)} µg/m³</span>
              </div>
            ))}
            <div className="mt-5 text-xs font-semibold uppercase tracking-widest text-muted">Avoid</div>
            {avoid.map((s) => (
              <div key={s.t} className="mt-3 flex items-center justify-between rounded-xl border border-line px-4 py-3 text-sm">
                <span className="font-semibold">{fmtDayHour(s.t)}</span>
                <span className="flex items-center gap-2 tabular-nums text-muted"><i className="h-2 w-2 rounded-full" style={{ background: levelOf(s.pm).color }} />{s.pm.toFixed(0)} µg/m³</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </Section>
  );
}
