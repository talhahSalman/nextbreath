"use client";
import { levelOf, pmToAqi } from "@/lib/aqi";
import { avg } from "@/lib/format";
import { useApp } from "@/lib/store";

export default function Ticker() {
  const { data, model } = useApp();
  if (!data) return null;
  const items = data.cities.map((c) => {
    const pm = avg(c[model].slice(0, 8));
    return { label: c.label, aqi: pmToAqi(pm), lvl: levelOf(pm) };
  });
  return (
    <div className="relative overflow-hidden border-y border-line bg-card py-4" aria-label="City AQI ticker">
      <div className="marquee flex w-max gap-12">
        {[...items, ...items].map((x, i) => (
          <span key={i} className="flex items-center gap-2.5 whitespace-nowrap text-sm font-semibold">
            <i className="h-2.5 w-2.5 rounded-full" style={{ background: x.lvl.color }} />{x.label}
            <span className="font-display tabular-nums text-muted">AQI {x.aqi}</span>
            <span className="text-xs font-medium text-muted">· {x.lvl.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
