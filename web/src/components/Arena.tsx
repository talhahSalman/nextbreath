"use client";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Trophy } from "lucide-react";
import site from "@/data/site_data.json";
import Section from "./Section";
import ChartTooltip from "./ChartTooltip";

const NAMES: Record<string, string> = {
  "Persistence (same as now)": "Baseline: no change", "Daily persistence (same as yesterday)": "Baseline: repeat yesterday",
  RNN: "RNN", LSTM: "LSTM",
};
const COLORS: Record<string, string> = {
  "Baseline: no change": "#B0B8B6", "Baseline: repeat yesterday": "#F2C94C", RNN: "#7CC4E8", LSTM: "#3AA69A",
};
const INSIGHTS = [
  ["LSTM wins overall", "MAE 13.19 vs 13.35 µg/m³ on 2026 test data, and it is more accurate in 27 of 41 cities."],
  ["RNN wins the next 12 hours", "For short forecasts (3 to 12 hours) the lighter RNN is more accurate. Recent readings are all it needs."],
  ["LSTM wins beyond 15 hours", "Its gated memory keeps longer patterns, so it is more accurate from 15 to 72 hours ahead."],
  ["LSTM wins long smog spells", "Sargodha, 12 Jan 2026: smog stayed high for days. LSTM error 24, RNN error 67."],
  ["RNN reacts faster when air clears", "Sargodha, 15 Jan 2026: the smog lifted suddenly. RNN error 32, LSTM error 68."],
  ["LSTM overfits sooner", "Its best validation score came at epoch 3 (RNN: epoch 7), even with the same dropout and weight decay."],
];

export default function Arena() {
  const overall = site.results.overall.map((r) => ({ ...r, name: NAMES[r.model] ?? r.model }));
  const base = Math.min(...overall.filter((r) => r.name.startsWith("Baseline")).map((r) => r.MAE));
  const best = Math.min(...overall.map((r) => r.MAE));
  const h = site.results.by_horizon as unknown as Record<string, number[]>;
  const horizon = h.hours.map((hr, i) => {
    const row: Record<string, number> = { hr };
    for (const k of Object.keys(NAMES)) row[NAMES[k]] = h[k][i];
    return row;
  });
  const rnnWins = site.results.by_city.filter((c) => c.RNN <= c.LSTM).length;

  return (
    <Section id="models" eyebrow="Model arena" title={<>RNN <span className="text-muted">vs</span> <span className="text-teal">LSTM</span></>}
      intro="Same data, same splits, same settings. Only the memory cell is different. All scores come from 2026 test data that neither model saw during training.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {overall.map((r) => {
          const win = r.MAE === best;
          return (
            <div key={r.name} className={`glass card-hover relative rounded-3xl p-6 ${win ? "!border-teal ring-1 ring-teal" : ""}`}>
              {win && <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-teal px-3 py-1 text-xs font-semibold text-white"><Trophy className="h-3.5 w-3.5" />Best</span>}
              <div className="flex items-center gap-2 text-sm font-semibold"><span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[r.name] }} />{r.name}</div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-5xl font-bold tabular-nums">{r.MAE.toFixed(1)}</span>
                <span className="text-sm text-muted">MAE µg/m³</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-bg py-2"><div className="font-bold">{r.RMSE.toFixed(1)}</div><div className="text-muted">RMSE</div></div>
                <div className="rounded-xl bg-bg py-2"><div className="font-bold">{r.R2.toFixed(2)}</div><div className="text-muted">R²</div></div>
                <div className="rounded-xl bg-bg py-2"><div className="font-bold">{r["AQI category acc %"].toFixed(0)}%</div><div className="text-muted">AQI acc</div></div>
              </div>
              {!r.name.startsWith("Baseline") && (
                <div className="mt-3 text-xs font-semibold text-teal">{(((base - r.MAE) / base) * 100).toFixed(0)}% lower error than the best baseline</div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="glass rounded-3xl p-6 md:p-8">
          <h3 className="font-display text-2xl font-bold">Error vs hours ahead</h3>
          <p className="mt-1 text-sm text-muted">Lower is better. Error grows the further ahead we look, but both models stay well below the baselines.</p>
          <div className="mt-6">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={horizon} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid stroke="#E4ECEA" vertical={false} />
                <XAxis dataKey="hr" tickFormatter={(v) => `${v}h`} ticks={[3, 12, 24, 36, 48, 60, 72]} tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                <Tooltip cursor={{ stroke: "#C9D6D3", strokeDasharray: "4 4" }} content={(p: any) => (
                  <ChartTooltip active={p.active} payload={p.payload} label={p.label} title={(l) => `${l} hours ahead`} unit="MAE in µg/m³ · lower is better" />)} />
                {Object.keys(COLORS).map((k) => {
                  const main = k === "RNN" || k === "LSTM";
                  return <Line key={k} dataKey={k} name={k} stroke={COLORS[k]} dot={false} strokeWidth={main ? 3 : 1.5}
                    strokeDasharray={main ? undefined : "5 5"} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} />;
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass rounded-3xl p-6 md:p-8">
          <h3 className="font-display text-2xl font-bold">City by city</h3>
          <p className="mt-1 text-sm text-muted">Test MAE (µg/m³). The dot marks the winner.</p>
          <div className="mt-5 space-y-1">
            {site.results.by_city.map((c) => {
              const rw = c.RNN <= c.LSTM;
              return (
                <div key={c.city} className="grid grid-cols-[100px_1fr_1fr] items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-bg">
                  <span className="font-semibold">{c.city}</span>
                  <span className={`flex items-center gap-1.5 tabular-nums ${rw ? "font-bold" : "text-muted"}`}><i className={`h-2 w-2 rounded-full ${rw ? "bg-sky" : ""}`} />RNN {c.RNN.toFixed(1)}</span>
                  <span className={`flex items-center gap-1.5 tabular-nums ${!rw ? "font-bold" : "text-muted"}`}><i className={`h-2 w-2 rounded-full ${!rw ? "bg-teal" : ""}`} />LSTM {c.LSTM.toFixed(1)}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-5 text-xs text-muted">RNN wins {rnnWins} cities, LSTM wins {site.results.by_city.length - rnnWins}. Errors are highest in Panjgur (desert dust) and smoggy Punjab, and lowest in the northern mountains.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {INSIGHTS.map(([t, d]) => (
          <div key={t} className="glass card-hover rounded-3xl p-6">
            <h4 className="font-display text-lg font-bold">{t}</h4>
            <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
