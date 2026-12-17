"use client";
import { useState } from "react";
import { CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Trophy } from "lucide-react";
import site from "@/data/site_data.json";
import Section from "./Section";
import ChartTooltip from "./ChartTooltip";
import { fmtDate, fmtDayHour } from "@/lib/format";

type Row = { t: string; observed?: number; actual?: number; rnn?: number; lstm?: number };

export default function Explorer() {
  const cities = site.dataset.cities;
  const [city, setCity] = useState("Lahore");
  const [idx, setIdx] = useState(0);
  const list = site.examples.filter((e) => e.city === city);
  const ex = list[Math.min(idx, list.length - 1)];
  const pt = ex.past_times.slice(-16), pv = ex.past.slice(-16);
  const rows: Row[] = pt.map((t, i) => ({ t, observed: pv[i] }));
  const last = pv[pv.length - 1];
  rows[rows.length - 1] = { ...rows[rows.length - 1], actual: last, rnn: last, lstm: last };
  ex.future_times.forEach((t, i) => rows.push({ t, actual: ex.actual[i], rnn: ex.rnn[i], lstm: ex.lstm[i] }));
  const winner = ex.rnn_mae <= ex.lstm_mae ? "RNN" : "LSTM";
  const gap = Math.abs(ex.rnn_mae - ex.lstm_mae);

  return (
    <Section id="explorer" eyebrow="Test-set explorer" title="See where each model shines, and where it slips"
      intro="Real 72-hour forecasts from the 2026 test period, which the models never saw during training. Pick a city and a date.">
      <div className="flex flex-wrap gap-2">
        {cities.map((c) => (
          <button key={c} type="button" onClick={() => { setCity(c); setIdx(0); }}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition active:scale-[0.97] ${city === c ? "border-ink bg-ink text-white" : "border-line bg-card text-muted hover:border-teal/50 hover:text-ink"}`}>
            {c}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {list.map((e, i) => (
          <button key={e.start} type="button" onClick={() => setIdx(i)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${i === idx ? "bg-teal text-white" : "bg-teal/10 text-teal hover:bg-teal/20"}`}>
            {fmtDate(e.start)}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="glass rounded-3xl p-4 md:p-6">
          <div className="mb-4 flex flex-wrap gap-5 text-sm text-muted">
            <span className="flex items-center gap-2"><i className="h-0.5 w-6 rounded bg-[#5B6B68]" />Before forecast</span>
            <span className="flex items-center gap-2"><i className="h-1 w-6 rounded bg-ink" />What really happened</span>
            <span className="flex items-center gap-2"><i className="h-1 w-6 rounded bg-sky" />RNN</span>
            <span className="flex items-center gap-2"><i className="h-1 w-6 rounded bg-teal" />LSTM</span>
          </div>
          <ResponsiveContainer width="100%" height={340}>
            <ComposedChart data={rows} margin={{ top: 16, right: 10, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="#E4ECEA" vertical={false} />
              <XAxis dataKey="t" tickFormatter={(t: string) => fmtDayHour(t)} interval={7} tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              <Tooltip cursor={{ stroke: "#C9D6D3", strokeDasharray: "4 4" }} content={(p: any) => (
                <ChartTooltip active={p.active} payload={p.payload} label={p.label} title={(l) => fmtDayHour(String(l))} />)} />
              <ReferenceLine x={pt[pt.length - 1]} stroke="#0F1E1C" strokeDasharray="3 3" label={{ value: "Forecast starts", position: "top", fontSize: 12, fill: "#0F1E1C" }} />
              <Line dataKey="observed" name="Before" stroke="#5B6B68" strokeWidth={2} dot={false} />
              <Line dataKey="actual" name="Actual" stroke="#0F1E1C" strokeWidth={2.5} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} />
              <Line dataKey="rnn" name="RNN" stroke="#7CC4E8" strokeWidth={3} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} />
              <Line dataKey="lstm" name="LSTM" stroke="#3AA69A" strokeWidth={3} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-col gap-4">
          {[["RNN", ex.rnn_mae, "#7CC4E8"], ["LSTM", ex.lstm_mae, "#3AA69A"]].map(([n, v, c]) => (
            <div key={n as string} className={`glass relative rounded-3xl p-5 ${winner === n ? "!border-teal ring-1 ring-teal" : ""}`}>
              {winner === n && <span className="absolute -top-3 right-5 inline-flex items-center gap-1 rounded-full bg-teal px-2.5 py-0.5 text-[11px] font-semibold text-white"><Trophy className="h-3 w-3" />Closer</span>}
              <div className="flex items-center gap-2 text-sm font-semibold"><span className="h-2.5 w-2.5 rounded-full" style={{ background: c as string }} />{n}</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold tabular-nums">{(v as number).toFixed(1)}</span>
                <span className="text-sm text-muted">MAE µg/m³</span>
              </div>
            </div>
          ))}
          <div className="glass rounded-3xl p-5 text-sm leading-relaxed text-muted">
            <span className="font-semibold text-ink">{winner}</span> was closer by <span className="font-semibold text-ink">{gap.toFixed(1)} µg/m³</span> for {city},
            starting {fmtDayHour(ex.start)}, {fmtDate(ex.start)}.
          </div>
        </div>
      </div>
    </Section>
  );
}
