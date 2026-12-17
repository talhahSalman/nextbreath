"use client";
import { createContext, useContext, useState } from "react";
import { useForecast } from "./useForecast";
import type { CityForecast, ForecastResponse } from "./live";
import type { ModelKey } from "./format";

type Ctx = { data: ForecastResponse | null; city: string; setCity: (c: string) => void;
  model: ModelKey; setModel: (m: ModelKey) => void; current?: CityForecast };
const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const data = useForecast();
  const [city, setCity] = useState("Lahore");
  const [model, setModel] = useState<ModelKey>("rnn");
  const current = data?.cities.find((c) => c.city === city);
  return <AppCtx.Provider value={{ data, city, setCity, model, setModel, current }}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const v = useContext(AppCtx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
}
