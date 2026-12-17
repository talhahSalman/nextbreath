import { ChevronRight } from "lucide-react";
import Section from "./Section";

const STEPS = [
  ["Input", "Last 7 days", "56 steps × 26 features: PM2.5, PM10, CO, NO₂, weather, time of day, season and city"],
  ["Recurrent layers", "2 × 64 units", "Basic RNN or LSTM, dropout 0.3 between layers"],
  ["Linear head", "64 → 24", "One output for every 3-hour step"],
  ["Residual", "+ latest PM2.5", "The model predicts the change from the latest reading"],
  ["Output", "Next 72 hours", "Converted back to µg/m³"],
];
const CELLS = [
  { name: "Basic RNN", params: "15,768", color: "#7CC4E8", formula: "hₜ = tanh(W·xₜ + U·hₜ₋₁ + b)",
    text: "One hidden state carries memory forward. Simple, fast and light, but older information fades quickly." },
  { name: "LSTM", params: "58,392", color: "#3AA69A", formula: "input · forget · output gates + cell state",
    text: "Gates decide what to keep, forget and pass on, so it can hold information for longer. More powerful, but easier to overfit." },
];

export default function Architecture() {
  return (
    <Section id="architecture" eyebrow="Architecture" title="How the forecast is made"
      intro="Both models share the same pipeline. The only difference is the recurrent cell in the middle.">
      <div className="grid gap-3 lg:grid-cols-5">
        {STEPS.map(([t, v, d], i) => (
          <div key={t} className="relative">
            <div className="glass card-hover h-full rounded-3xl p-5">
              <div className="text-xs font-semibold uppercase tracking-widest text-teal">{String(i + 1).padStart(2, "0")} · {t}</div>
              <div className="mt-2 font-display text-xl font-bold">{v}</div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </div>
            {i < STEPS.length - 1 && <ChevronRight className="absolute -right-3 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 text-muted lg:block" />}
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {CELLS.map((c) => (
          <div key={c.name} className="glass card-hover rounded-3xl p-8">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-2xl font-bold"><span className="h-3 w-3 rounded-full" style={{ background: c.color }} />{c.name}</h3>
              <span className="rounded-full bg-bg px-3 py-1 text-xs font-semibold text-muted">{c.params} parameters</span>
            </div>
            <div className="mt-4 rounded-2xl bg-bg px-4 py-3 font-mono text-sm">{c.formula}</div>
            <p className="mt-4 leading-relaxed text-muted">{c.text}</p>
          </div>
        ))}
      </div>
      <div className="glass mt-6 grid gap-4 rounded-3xl p-6 text-sm sm:grid-cols-2 lg:grid-cols-4">
        {[["Optimizer", "AdamW · lr 5e-4 · weight decay 1e-3"], ["Loss", "Smooth L1 on log PM2.5"],
          ["Training", "Batch 256 · early stopping (patience 7)"], ["Fairness", "Same seed, data, splits and settings"]].map(([k, v]) => (
          <div key={k}><div className="text-xs font-semibold uppercase tracking-widest text-muted">{k}</div><div className="mt-1 font-semibold">{v}</div></div>
        ))}
      </div>
    </Section>
  );
}
