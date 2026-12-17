"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ChartTooltip({ active, payload, label, title, unit = "µg/m³", digits = 1 }: {
  active?: boolean; payload?: readonly any[]; label?: any; title?: (l: any) => string; unit?: string; digits?: number }) {
  if (!active || !payload?.length) return null;
  const seen = new Set<string>();
  const rows = payload.filter((p) => p.value != null && !seen.has(String(p.name)) && seen.add(String(p.name)))
    .map((p) => ({ name: String(p.name), v: Number(p.value), color: p.color ?? p.stroke ?? "#5B6B68" }))
    .sort((a, b) => b.v - a.v);
  return (
    <div className="min-w-[190px] rounded-2xl border border-line bg-card px-4 py-3 shadow-[0_16px_40px_-16px_rgba(15,30,28,0.35)]">
      <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-widest text-muted">{title ? title(label) : String(label)}</div>
      <div className="space-y-1.5">
        {rows.map((r) => (
          <div key={r.name} className="flex items-center gap-2.5 text-sm">
            <i className="h-2.5 w-2.5 rounded-full" style={{ background: r.color }} />
            <span className="flex-1 text-muted">{r.name}</span>
            <span className="font-semibold tabular-nums">{r.v.toFixed(digits)}</span>
          </div>
        ))}
      </div>
      {unit && <div className="mt-2.5 border-t border-line pt-2 text-[11px] text-muted">{unit}</div>}
    </div>
  );
}
