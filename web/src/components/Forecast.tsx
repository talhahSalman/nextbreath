"use client";
import { CartesianGrid, ComposedChart, Line, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { levelOf, LEVELS } from "@/lib/aqi";
import { avg, fmtDayHour, type ModelKey } from "@/lib/format";
import type { CityForecast } from "@/lib/live";
import Section from "./Section";

type Row = { t: string; observed?: number; rnn?: number; lstm?: number; actual?: number };

export default function Forecast({ c, model }: { c?: CityForecast; model: ModelKey }) {
  if (!c) return (
    <Section id="forecast" eyebrow="72-hour forecast" title="Loading the forecast…">
      <div className="glass h-[420px] animate-pulse rounded-3xl" />
    </Section>
  );
  const past = c.past.slice(-16);
  const now = past[past.length - 1];
  const rows: Row[] = past.map((p) => ({ t: p.t, observed: p.pm }));
  rows[rows.length - 1] = { ...rows[rows.length - 1], rnn: now.pm, lstm: now.pm, actual: c.actual ? now.pm : undefined };
  c.times.forEach((t, i) => rows.push({ t, rnn: c.rnn[i], lstm: c.lstm[i], actual: c.actual?.[i] }));
  const all = rows.flatMap((r) => [r.observed, r.rnn, r.lstm, r.actual]).filter((v): v is number => v != null);
  const yMax = Math.ceil((Math.max(...all) * 1.15) / 10) * 10;
  const bands = LEVELS.filter((l) => l.pmMin < yMax);
  const style = (m: ModelKey) => ({ strokeWidth: model === m ? 3.5 : 1.8, strokeDasharray: model === m ? undefined : "6 5" });
  const r24 = avg(c.rnn.slice(0, 8)), l24 = avg(c.lstm.slice(0, 8));

  return (
    <Section id="forecast" eyebrow="72-hour forecast"
      title={<>What the next three days look like in <span className="text-gradient">{c.label}</span></>}
      intro="The grey line shows the last two days of measured PM2.5. The coloured lines show what each model expects next. The background bands are the official AQI levels.">
      <div className="glass rounded-3xl p-4 md:p-8">
        <div className="mb-5 flex flex-wrap gap-5 text-sm text-muted">
          <span className="flex items-center gap-2"><i className="h-0.5 w-6 rounded bg-[#5B6B68]" />Measured</span>
          <span className="flex items-center gap-2"><i className="h-1 w-6 rounded bg-sky" />RNN forecast</span>
          <span className="flex items-center gap-2"><i className="h-1 w-6 rounded bg-teal" />LSTM forecast</span>
          {c.actual && <span className="flex items-center gap-2"><i className="h-0.5 w-6 rounded bg-ink" />What really happened</span>}
        </div>
        <ResponsiveContainer width="100%" height={380}>
          <ComposedChart data={rows} margin={{ top: 16, right: 12, left: -12, bottom: 0 }}>
            {bands.map((l) => (
              <ReferenceArea key={l.key} y1={l.pmMin} y2={Math.min(l.pmMax, yMax)} fill={l.color} fillOpacity={0.09} stroke="none" />
            ))}
            <CartesianGrid stroke="#E4ECEA" vertical={false} />
            <XAxis dataKey="t" tickFormatter={(t: string) => fmtDayHour(t)} interval={7}
              tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, yMax]} tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 16, border: "1px solid #E4ECEA", boxShadow: "0 12px 32px -12px rgba(0,0,0,.18)" }}
              labelFormatter={(l) => fmtDayHour(String(l))} formatter={(v) => `${v} µg/m³`} />
            <ReferenceLine x={now.t} stroke="#0F1E1C" strokeDasharray="3 3"
              label={{ value: "Now", position: "top", fontSize: 12, fill: "#0F1E1C" }} />
            <Line dataKey="observed" name="Measured" stroke="#5B6B68" strokeWidth={2} dot={false} />
            {c.actual && <Line dataKey="actual" name="Actual" stroke="#0F1E1C" strokeWidth={2} dot={false} />}
            <Line dataKey="rnn" name="RNN" stroke="#7CC4E8" dot={false} {...style("rnn")} />
            <Line dataKey="lstm" name="LSTM" stroke="#3AA69A" dot={false} {...style("lstm")} />
          </ComposedChart>
        </ResponsiveContainer>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[["RNN", r24], ["LSTM", l24]].map(([n, v]) => (
            <div key={n as string} className="flex items-center justify-between rounded-2xl bg-bg px-5 py-4">
              <span className="text-sm text-muted">{n} · next 24h average</span>
              <span className="flex items-center gap-2 font-display text-2xl font-bold">
                <span className="h-3 w-3 rounded-full" style={{ background: levelOf(v as number).color }} />
                {(v as number).toFixed(0)} <span className="text-sm font-normal text-muted">µg/m³</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
