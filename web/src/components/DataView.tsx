import site from "@/data/site_data.json";
import Section from "./Section";

const COLLECT = [
  ["Pick the cities", "41 cities across all four provinces and Gilgit-Baltistan. Islamabad and Rawalpindi share one data grid cell, so they're merged."],
  ["Write a collector", "A Python script calls the Open-Meteo APIs for air quality (CAMS) and weather (ERA5) in 6-month chunks, with retries."],
  ["Pull 4+ years", "Hourly data from August 2022 to December 2026: PM2.5, PM10, CO, NO₂ plus 7 weather variables."],
  ["Save and document", "Raw CSVs, a metadata file (sources, parameters, timestamps) and an overview chart, all on GitHub."],
];
const PREP = [
  ["Fill tiny gaps", "Only 0.2% was missing. Gaps of up to 3 hours were filled by interpolation."],
  ["Use real time steps", "The CAMS data is natively every 3 hours, so we keep only those points instead of interpolated ones."],
  ["Build features", "Log-scaled pollutants, wind as u/v vectors, 3-hour weather averages, time-of-day and season cycles, city flags."],
  ["Split by date", "Train, then validation, then test, in time order. Scaling is learned from training data only, so there's no peeking at the future."],
];
const FIGS = [["pm25_overview.png", "Daily PM2.5 in four cities. Winter smog spikes every year."],
  ["split_lahore.png", "Chronological train / validation / test split (Lahore)."],
  ["training_curves.png", "Training and validation loss for both models."],
  ["error_by_horizon.png", "Test error vs hours ahead, against both baselines."],
  ["example_predictions.png", "Example 72-hour forecasts: where each model did well or struggled."]];

export default function DataView() {
  const d = site.dataset;
  const total = d.windows.train + d.windows.val + d.windows.test;
  const stats = [[String(d.cities.length), "cities"], [d.rows.toLocaleString("en-US"), "data points"],
    ["4.3", "years of data"], ["3h", "time step"], [String(d.features), "features"], [total.toLocaleString("en-US"), "training windows"]];
  const splits = [["Train", d.windows.train, d.splits.train, "#3AA69A"], ["Validation", d.windows.val, d.splits.val, "#F2C94C"],
    ["Test", d.windows.test, d.splits.test, "#EB6A6A"]] as const;
  return (
    <>
      <Section id="data" eyebrow="Dataset" title="Collected from scratch"
        intro="The dataset was built specifically for this project with a custom Python collector, then cleaned and prepared in Google Colab.">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {stats.map(([v, l]) => (
            <div key={l} className="glass card-hover rounded-3xl p-5">
              <div className="font-display text-3xl font-bold tabular-nums">{v}</div>
              <div className="mt-1 text-sm text-muted">{l}</div>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {[["How it was collected", COLLECT], ["How it was prepared", PREP]].map(([title, items]) => (
            <div key={title as string} className="glass rounded-3xl p-8">
              <h3 className="font-display text-2xl font-bold">{title as string}</h3>
              <ol className="mt-6 space-y-5">
                {(items as string[][]).map(([t, x], i) => (
                  <li key={t} className="flex gap-4">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-teal/10 text-sm font-bold text-teal">{i + 1}</span>
                    <div><div className="font-semibold">{t}</div><p className="mt-1 text-sm leading-relaxed text-muted">{x}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <div className="glass mt-6 rounded-3xl p-8">
          <h3 className="font-display text-2xl font-bold">Chronological split</h3>
          <p className="mt-1 text-sm text-muted">The same split is used for both models. Validation and test both include a winter smog season.</p>
          <div className="mt-6 flex h-4 overflow-hidden rounded-full">
            {splits.map(([n, v, , c]) => <div key={n} style={{ width: `${(v / total) * 100}%`, background: c }} />)}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {splits.map(([n, v, r, c]) => (
              <div key={n}>
                <div className="flex items-center gap-2 font-semibold"><i className="h-2.5 w-2.5 rounded-full" style={{ background: c }} />{n}</div>
                <div className="mt-1 text-sm text-muted">{r[0]} → {r[1]}</div>
                <div className="text-sm text-muted">{v.toLocaleString("en-US")} windows</div>
              </div>
            ))}
          </div>
        </div>
      </Section>
      <Section id="figures" eyebrow="Figures" title="Charts from the notebooks">
        <div className="grid gap-6 md:grid-cols-2">
          {FIGS.map(([f, cap]) => (
            <figure key={f} className="glass card-hover overflow-hidden rounded-3xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/figures/${f}`} alt={cap} className="w-full bg-white" loading="lazy" />
              <figcaption className="border-t border-line px-5 py-4 text-sm text-muted">{cap}</figcaption>
            </figure>
          ))}
        </div>
      </Section>
    </>
  );
}
