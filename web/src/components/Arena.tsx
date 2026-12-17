"use client";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Trophy } from "lucide-react";
import site from "@/data/site_data.json";
import Section from "./Section";

const NAMES: Record<string, string> = {
  "Persistence (same as now)": "Same as now", "Daily persistence (same as yesterday)": "Same as yesterday",
  RNN: "RNN", LSTM: "LSTM",
};
const COLORS: Record<string, string> = {
  "Same as now": "#B0B8B6", "Same as yesterday": "#F2C94C", RNN: "#7CC4E8", LSTM: "#3AA69A",
};

const INSIGHTS = [
  ["Both beat the baselines", "RNN and LSTM cut error by about 18% versus “same as yesterday”, and stay ahead at every hour up to 72h."],
  ["RNN wins, by a hair", "MAE 15.43 vs 15.55 µg/m³, with 4× fewer parameters (15.8k vs 58.4k). Recent days matter most here."],
  ["LSTM wins long smog spells", "On 12 Jan 2026 in Lahore, smog stayed high for days. LSTM error: 21. RNN error: 72."],
  ["LSTM struggles when air clears", "On 26 Jan the smog lifted suddenly, but LSTM held on to high values (error 85 vs 29)."],
  ["Both miss extreme spikes", "Peaks above 300 µg/m³ are rare in training data, so both models under-predict them."],
  ["LSTM overfits sooner", "Even with the same dropout and weight decay, its validation error turned upward after epoch 5."],
];

export default function Arena() {
  const overall = site.results.overall.map((r) => ({ ...r, name: NAMES[r.model] ?? r.model }));
  const base = overall.find((r) => r.name === "Same as yesterday")!.MAE;
  const best = Math.min(...overall.map((r) => r.MAE));
  const h = site.results.by_horizon as unknown as Record<string, number[]>;
  const horizon = h.hours.map((hr, i) => {
    const row: Record<string, number> = { hr };
    for (const k of Object.keys(NAMES)) row[NAMES[k]] = h[k][i];
    return row;
  });
  const cities = site.results.by_city;

  return (
    <Section id="models" eyebrow="Model arena" title={<>RNN <span className="text-muted">vs</span> <span className="text-gradient">LSTM</span></>}
      intro="Same data, same splits, same settings. Only the memory cell is different. All scores come from 2026 test data that neither model ever saw during training.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {overall.map((r) => {
          const win = r.MAE === best;
          return (
            <div key={r.name} className={`glass relative rounded-3xl p-6 ${win ? "ring-2 ring-teal" : ""}`}>
              {win && <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-teal px-3 py-1 text-xs font-semibold text-white"><Trophy className="h-3.5 w-3.5" />Best</span>}
              <div className="flex items-center gap-2 text-sm font-semibold">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[r.name] }} />{r.name}
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-5xl font-bold tabular-nums">{r.MAE.toFixed(1)}</span>
                <span className="text-sm text-muted">MAE µg/m³</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-bg py-2"><div className="font-bold">{r.RMSE.toFixed(1)}</div><div className="text-muted">RMSE</div></div>
                <div className="rounded-xl bg-bg py-2"><div className="font-bold">{r.R2.toFixed(2)}</div><div className="text-muted">R²</div></div>
                <div className="rounded-xl bg-bg py-2"><div className="font-bold">{r["AQI category acc %"].toFixed(0)}%</div><div className="text-muted">AQI acc</div></div>
              </div>
              {(r.name === "RNN" || r.name === "LSTM") && (
                <div className="mt-3 text-xs font-semibold text-teal">{(((base - r.MAE) / base) * 100).toFixed(0)}% better than “same as yesterday”</div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="glass rounded-3xl p-6 md:p-8">
          <h3 className="font-display text-2xl font-bold">Error vs hours ahead</h3>
          <p className="mt-1 text-sm text-muted">Lower is better. Errors grow the further ahead we look, but both models stay well below the baselines.</p>
          <div className="mt-6">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={horizon} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid stroke="#E4ECEA" vertical={false} />
                <XAxis dataKey="hr" tickFormatter={(v) => `${v}h`} ticks={[3, 12, 24, 36, 48, 60, 72]}
                  tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 16, border: "1px solid #E4ECEA" }}
                  labelFormatter={(l) => `${l} hours ahead`} formatter={(v) => `${Number(v).toFixed(1)} µg/m³`} />
                {Object.keys(COLORS).map((k) => (
                  <Line key={k} dataKey={k} stroke={COLORS[k]} dot={false}
                    strokeWidth={k === "RNN" || k === "LSTM" ? 3 : 1.5} strokeDasharray={k === "RNN" || k === "LSTM" ? undefined : "5 5"} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-3xl p-6 md:p-8">
          <h3 className="font-display text-2xl font-bold">City by city</h3>
          <p className="mt-1 text-sm text-muted">Test MAE (µg/m³). The dot marks the winner.</p>
          <div className="mt-5 space-y-2.5">
            {cities.map((c) => {
              const rw = c.RNN <= c.LSTM;
              return (
                <div key={c.city} className="grid grid-cols-[95px_1fr_1fr] items-center gap-3 text-sm">
                  <span className="font-semibold">{c.city}</span>
                  <span className={`flex items-center gap-1.5 tabular-nums ${rw ? "font-bold" : "text-muted"}`}>
                    <i className={`h-2 w-2 rounded-full ${rw ? "bg-sky" : "bg-transparent"}`} />RNN {c.RNN.toFixed(1)}</span>
                  <span className={`flex items-center gap-1.5 tabular-nums ${!rw ? "font-bold" : "text-muted"}`}>
                    <i className={`h-2 w-2 rounded-full ${!rw ? "bg-teal" : "bg-transparent"}`} />LSTM {c.LSTM.toFixed(1)}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-5 text-xs text-muted">RNN wins 6 cities, LSTM wins 5. Errors are highest in smoggy Punjab and lowest in cleaner Karachi and Hyderabad.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {INSIGHTS.map(([t, d]) => (
          <div key={t} className="glass rounded-3xl p-6">
            <h4 className="font-display text-lg font-bold">{t}</h4>
            <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
