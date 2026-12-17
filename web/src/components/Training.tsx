"use client";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import site from "@/data/site_data.json";
import Section from "./Section";
import ChartTooltip from "./ChartTooltip";

const SERIES = [["RNN train", "#7CC4E8", true], ["RNN validation", "#7CC4E8", false],
  ["LSTM train", "#3AA69A", true], ["LSTM validation", "#3AA69A", false]] as const;

export default function Training() {
  const h = site.history;
  const n = Math.max(h.rnn.train_loss.length, h.lstm.train_loss.length);
  const rows = Array.from({ length: n }, (_, i) => ({ ep: i + 1,
    "RNN train": h.rnn.train_loss[i], "RNN validation": h.rnn.val_loss[i],
    "LSTM train": h.lstm.train_loss[i], "LSTM validation": h.lstm.val_loss[i] }));
  return (
    <Section id="training" eyebrow="Training" title="Learning curves"
      intro="Dashed lines show training loss and solid lines show validation loss. The LSTM keeps improving on training data while its validation loss rises after epoch 3. That's overfitting. The RNN stays steadier.">
      <div className="glass rounded-3xl p-6 md:p-8">
        <div className="mb-5 flex flex-wrap gap-5 text-sm text-muted">
          {SERIES.map(([k, c, dash]) => (
            <span key={k} className="flex items-center gap-2"><i className="h-0 w-6 border-t-2" style={{ borderColor: c, borderStyle: dash ? "dashed" : "solid" }} />{k}</span>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={340}>
          <LineChart data={rows} margin={{ top: 5, right: 10, left: -5, bottom: 0 }}>
            <CartesianGrid stroke="#E4ECEA" vertical={false} />
            <XAxis dataKey="ep" tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} />
            <YAxis domain={["auto", "auto"]} tick={{ fontSize: 12, fill: "#5B6B68" }} axisLine={false} tickLine={false} tickFormatter={(v) => Number(v).toFixed(2)} />
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            <Tooltip cursor={{ stroke: "#C9D6D3", strokeDasharray: "4 4" }} content={(p: any) => (
              <ChartTooltip active={p.active} payload={p.payload} label={p.label} title={(l) => `Epoch ${l}`} unit="Smooth L1 loss · lower is better" digits={4} />)} />
            {SERIES.map(([k, c, dash]) => (
              <Line key={k} dataKey={k} name={k} stroke={c} dot={false} strokeWidth={dash ? 1.8 : 3} strokeDasharray={dash ? "6 5" : undefined}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }} connectNulls={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Section>
  );
}
