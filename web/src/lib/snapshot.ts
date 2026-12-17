import site from "@/data/site_data.json";
import type { CityForecast, ForecastResponse } from "./live";

const LABELS: Record<string, string> = { Islamabad: "Islamabad / Rawalpindi", Mingora: "Mingora (Swat)" };

export function snapshotResponse(): ForecastResponse {
  const cities = site.dataset.cities.map((city): CityForecast => {
    const ex = site.examples.filter((e) => e.city === city).sort((a, b) => (a.start < b.start ? 1 : -1))[0];
    return {
      city, label: LABELS[city] ?? city, source: "snapshot",
      lastObserved: ex.past_times[ex.past_times.length - 1],
      past: ex.past_times.map((t, i) => ({ t, pm: ex.past[i] })),
      times: ex.future_times, rnn: ex.rnn, lstm: ex.lstm, actual: ex.actual,
    };
  });
  return { generatedAt: new Date().toISOString(), source: "snapshot", cities };
}
