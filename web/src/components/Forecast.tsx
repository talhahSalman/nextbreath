"use client";
import { CartesianGrid, ComposedChart, Line, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Loader from "./Loader";
import Section from "./Section";
import ChartTooltip from "./ChartTooltip";
import { levelOf, LEVELS } from "@/lib/aqi";
import { avg, fmtDayHour, type ModelKey } from "@/lib/format";
import { useApp } from "@/lib/store";

type Row = { t: string; observed?: number; rnn?: number; lstm?: number; actual?: number };

export default function Forecast() {
  const { current: c, model } = useApp();
  if (!c) return <div className="grid min-h-[60vh] place-items-center"><Loader /></div>;
  const past = c.past.slice(-16);
  const now = past[past.length - 1];
  const rows: Row[] = past.map((p) => ({ t: p.t, observed: p.pm }));
  rows[rows.length - 1] = { ...rows[rows.length - 1], rnn: now.pm, lstm: now.pm, actual: c.actual ? now.pm : undefined };
  c.times.forEach((t, i) => rows.push({ t, rnn: c.rnn[i], lstm: c.lstm[i], actual: c.actual?.[i] }));
  const all = rows.flatMap((r) => [r.observed, r.rnn, r.lstm, r.actual]).filter((v): v is number => v != null);
  const yMax = Math.ceil((Math.max(...all) * 1.15) / 20) * 20;
  const bands = LEVELS.filter((l) => l.pmMin < yMax);
  const style = (m: ModelKey) => ({ strokeWidth: model === m ? 3.5 : 1.8, strokeDasharray: model === m ? undefined : "6 5" });
  const avgs: [string, number][] = [["RNN", avg(c.rnn.slice(0, 8))], ["LSTM", avg(c.lstm.slice(0, 8))]];

  return (
    <Section id="forecast" eyebrow="72-hour forecast" title={<>The next three days in <span className="text-teal">{c.label}</span></>}
      intro="The grey line shows the last two days of observed PM2.5 (CAMS). The coloured lines show what each model expects next. Background bands are the official AQI levels.">
      <div className="glass rounded-3xl p-4 md:p-8">
        <div className="mb-5 flex flex-wrap gap-5 text-sm text-muted">
          <span className="flex items-center gap-2"><i className="h-0.5 w-6 rounded bg-[#5B6B68]" />Observed (CAMS)</span>
          <span className="flex items-center gap-2"><i className="h-1 w-6 rounded bg-sky" />RNN forecast</span>
          <span className="flex items-center gap-2"><i className="h-1 w-6 rounded bg-teal" />LSTM forecast</span>
          {c.actual && <span className="flex items-center gap-2"><i className="h-0.5 w-6 rounded bg-ink" />What really happened</span>}
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <ComposedChart data={rows} margin={{ top: 18, right: 12, left: -12, bottom: 0 }}>
            {bands.map((l) => <ReferenceArea key={l.key} y1={l.pmMin} y2={Math.min(l.pmMax, yMax)} fill={l.color} fillOpacity={0.08} stroke="none" />)}
            <CartesianGrid stroke="#E4ECEA" vertical={false} />
            <XAxis dataKey="t" tickFormatter={(t: string) => fmtDayHour(t)} interval={7} tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, yMax]} tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            <Tooltip cursor={{ stroke: "#C9D6D3", strokeDasharray: "4 4" }} content={(p: any) => (
              <ChartTooltip active={p.active} payload={p.payload} label={p.label} title={(l) => fmtDayHour(String(l))} />)} />
            <ReferenceLine x={now.t} stroke="#0F1E1C" strokeDasharray="3 3" label={{ value: "Now", position: "top", fontSize: 12, fill: "#0F1E1C" }} />
            <Line dataKey="observed" name="Observed" stroke="#5B6B68" strokeWidth={2} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} />
            {c.actual && <Line dataKey="actual" name="Actual" stroke="#0F1E1C" strokeWidth={2} dot={false} />}
            <Line dataKey="rnn" name="RNN" stroke="#7CC4E8" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} {...style("rnn")} />
            <Line dataKey="lstm" name="LSTM" stroke="#3AA69A" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} {...style("lstm")} />
          </ComposedChart>
        </ResponsiveContainer>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {avgs.map(([n, v]) => (
            <div key={n} className="flex items-center justify-between rounded-2xl bg-bg px-5 py-4">
              <span className="text-sm text-muted">{n} · next 24h average</span>
              <span className="flex items-center gap-2 font-display text-2xl font-bold">
                <span className="h-3 w-3 rounded-full" style={{ background: levelOf(v).color }} />
                {v.toFixed(0)} <span className="text-sm font-normal text-muted">µg/m³</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
