"use client";
import { levelOf, pmToAqi } from "@/lib/aqi";
import { avg, type ModelKey } from "@/lib/format";
import type { ForecastResponse } from "@/lib/live";
import Section from "./Section";

function Spark({ f, max, color }: { f: number[]; max: number; color: string }) {
  const W = 160, H = 40;
  const pts = f.map((v, i) => `${(i / (f.length - 1)) * W},${H - (v / max) * (H - 4) - 2}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-10 w-full" preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export default function Cities({ data, model, setCity }: { data: ForecastResponse | null; model: ModelKey;
  setCity: (c: string) => void }) {
  if (!data) return null;
  const rows = data.cities.map((c) => {
    const f = c[model]; const pm = avg(f.slice(0, 8));
    return { c, f, pm, aqi: pmToAqi(pm), lvl: levelOf(pm) };
  }).sort((a, b) => b.pm - a.pm);
  const max = Math.max(...rows.flatMap((r) => r.f));

  return (
    <Section id="cities" eyebrow="Across Pakistan" title="Who's breathing the worst air?"
      intro={`All 11 cities ranked by their ${model.toUpperCase()} forecast for the next 24 hours. Tap any city to open its full forecast.`}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((r, i) => (
          <button key={r.c.city}
            onClick={() => { setCity(r.c.city); document.getElementById("top")?.scrollIntoView({ behavior: "smooth" }); }}
            className="glass group rounded-3xl p-5 text-left transition hover:-translate-y-1 hover:shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold text-muted">#{i + 1}</div>
                <div className="font-display text-xl font-bold leading-tight">{r.c.label}</div>
              </div>
              <div className="text-right">
                <div className="font-display text-3xl font-bold tabular-nums">{r.aqi}</div>
                <div className="text-[10px] uppercase tracking-widest text-muted">AQI</div>
              </div>
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
              style={{ background: `color-mix(in oklab, ${r.lvl.color} 22%, white)` }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: r.lvl.color }} />{r.lvl.label}
            </div>
            <div className="mt-3"><Spark f={r.f} max={max} color={r.lvl.color} /></div>
            <div className="mt-1 flex justify-between text-[11px] text-muted"><span>now</span><span>+72h</span></div>
          </button>
        ))}
      </div>
    </Section>
  );
}
