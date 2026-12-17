"use client";
import { levelOf, pmToAqi } from "@/lib/aqi";
import { avg, type ModelKey } from "@/lib/format";
import type { ForecastResponse } from "@/lib/live";

export default function Ticker({ data, model }: { data: ForecastResponse | null; model: ModelKey }) {
  if (!data) return <div className="h-[58px] border-y border-line" />;
  const items = data.cities.map((c) => {
    const pm = avg(c[model].slice(0, 8));
    return { label: c.label, aqi: pmToAqi(pm), lvl: levelOf(pm) };
  });
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-line bg-card/70 py-4" aria-label="City AQI ticker">
      <div className="marquee flex w-max gap-12">
        {row.map((x, i) => (
          <span key={i} className="flex items-center gap-2.5 whitespace-nowrap text-sm font-semibold">
            <i className="h-2.5 w-2.5 rounded-full" style={{ background: x.lvl.color }} />
            {x.label}
            <span className="font-display tabular-nums text-muted">AQI {x.aqi}</span>
            <span className="text-xs font-medium text-muted">· {x.lvl.label}</span>
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24" style={{ background: "linear-gradient(90deg, var(--bg), transparent)" }} />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24" style={{ background: "linear-gradient(270deg, var(--bg), transparent)" }} />
    </div>
  );
}
