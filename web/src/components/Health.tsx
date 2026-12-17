"use client";
import { useState } from "react";
import { Baby, Heart, HeartPulse, PersonStanding, Users, Wind } from "lucide-react";
import Loader from "./Loader";
import Section from "./Section";
import { levelIndex, levelOf, LEVELS, maskAdvised, windowsOk } from "@/lib/aqi";
import { avg, fmtDay, fmtDayHour, fmtHour, hourOf } from "@/lib/format";
import { useApp } from "@/lib/store";

const TABS = [
  { key: "everyone", label: "Everyone", icon: <Users />, tip: "Healthy adults cope with short exposure, but long outdoor exercise on smoggy days adds up." },
  { key: "children", label: "Children", icon: <Baby />, tip: "Children breathe faster and take in more air for their size, so they absorb more pollution." },
  { key: "elderly", label: "Older adults", icon: <PersonStanding />, tip: "Watch for breathlessness, coughing or chest discomfort, and rest indoors if they appear." },
  { key: "pregnant", label: "Pregnant women", icon: <Heart />, tip: "Polluted air during pregnancy is linked to low birth weight, so cutting exposure really matters." },
  { key: "asthma", label: "Asthma / COPD", icon: <Wind />, tip: "Keep your reliever inhaler close and follow your asthma action plan." },
  { key: "heart", label: "Heart patients", icon: <HeartPulse />, tip: "Avoid heavy effort outdoors on smoggy days. Fine particles put extra strain on the heart." },
];

function Row({ label, value, good }: { label: string; value: string; good: boolean | null }) {
  const color = good === null ? "#F2C94C" : good ? "#6CCB8E" : "#EB6A6A";
  return (
    <div className="flex items-center justify-between border-b border-line py-4 last:border-0">
      <span className="text-muted">{label}</span>
      <span className="flex items-center gap-2 font-semibold"><span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />{value}</span>
    </div>
  );
}

export default function Health() {
  const { current: c, model } = useApp();
  const [tab, setTab] = useState("everyone");
  if (!c) return <div className="grid min-h-[60vh] place-items-center"><Loader /></div>;
  const f = c[model];
  const pm = avg(f.slice(0, 8));
  const lvl = levelOf(pm), idx = levelIndex(pm);
  const sens = tab !== "everyone";
  const t = TABS.find((x) => x.key === tab)!;
  const ex: [string, boolean | null] = idx >= (sens ? 2 : 3) ? ["Avoid", false] : idx >= (sens ? 1 : 2) ? ["Keep it light", null] : ["Go for it", true];
  const blocks = c.times.map((time, i) => ({ time, pm: f[i] }));
  const best = new Set(blocks.filter((b) => hourOf(b.time) >= 5 && hourOf(b.time) <= 20).sort((a, b) => a.pm - b.pm).slice(0, 3).map((b) => b.time));
  const days = blocks.reduce<Record<string, typeof blocks>>((acc, b) => { (acc[b.time.slice(0, 10)] ??= []).push(b); return acc; }, {});

  return (
    <Section id="health" eyebrow="Your health" title="What this air means for you"
      intro={`Advice for the next 24 hours in ${c.label}, based on the ${model.toUpperCase()} forecast. Choose who it's for.`}>
      <div className="flex flex-wrap gap-2">
        {TABS.map((x) => (
          <button key={x.key} type="button" onClick={() => setTab(x.key)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition active:scale-[0.97] [&>svg]:h-4 [&>svg]:w-4 ${tab === x.key ? "border-ink bg-ink text-white" : "border-line bg-card text-muted hover:border-teal/50 hover:text-ink"}`}>
            {x.icon}{x.label}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-[1.2fr_1fr]">
        <div className="glass rounded-3xl p-8">
          <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: `color-mix(in oklab, ${lvl.color} 22%, white)` }}>
            <span className="h-2 w-2 rounded-full" style={{ background: lvl.color }} />{lvl.label}
          </div>
          <p className="mt-5 font-display text-2xl font-semibold leading-snug md:text-3xl">{sens ? lvl.sensitive : lvl.general}</p>
          <p className="mt-5 text-muted">{t.tip}</p>
        </div>
        <div className="glass rounded-3xl px-8 py-4">
          <Row label="Face mask outdoors" value={maskAdvised(pm, sens) ? "Recommended" : "Not needed"} good={!maskAdvised(pm, sens)} />
          <Row label="Windows" value={windowsOk(pm) ? "OK to open" : "Keep closed"} good={windowsOk(pm)} />
          <Row label="Outdoor exercise" value={ex[0]} good={ex[1]} />
          <Row label="Air purifier" value={idx >= 3 ? "Run it" : idx >= 2 ? "Helpful" : "Not needed"} good={idx >= 3 ? false : idx >= 2 ? null : true} />
        </div>
      </div>
      <div className="glass mt-6 rounded-3xl p-6 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-bold">Safe-hours planner</h3>
            <p className="mt-1 text-sm text-muted">Every 3-hour block for the next 72 hours. ★ marks the cleanest daytime slots to step outside.</p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted">
            {LEVELS.slice(0, 5).map((l) => <span key={l.key} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />{l.label}</span>)}
          </div>
        </div>
        <div className="mt-6 space-y-4">
          {Object.entries(days).map(([d, bs]) => (
            <div key={d} className="grid grid-cols-[90px_1fr] items-center gap-3">
              <span className="text-sm font-semibold">{fmtDay(bs[0].time)}</span>
              <div className="grid grid-cols-8 gap-2">
                {bs.map((b) => (
                  <div key={b.time} title={`${fmtDayHour(b.time)} · ${b.pm.toFixed(0)} µg/m³ · ${levelOf(b.pm).label}`}
                    className={`relative rounded-xl px-2 py-2.5 text-center transition hover:-translate-y-0.5 hover:shadow-md ${best.has(b.time) ? "ring-2 ring-teal ring-offset-2" : ""}`}
                    style={{ background: `color-mix(in oklab, ${levelOf(b.pm).color} 28%, white)` }}>
                    {best.has(b.time) && <span className="absolute -right-1 -top-2 text-teal">★</span>}
                    <div className="text-[11px] text-muted">{fmtHour(b.time)}</div>
                    <div className="font-display text-lg font-bold tabular-nums">{b.pm.toFixed(0)}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-xs text-muted">General public-health guidance based on US EPA AQI levels. Not medical advice: always follow your doctor&apos;s instructions.</p>
      </div>
    </Section>
  );
}
