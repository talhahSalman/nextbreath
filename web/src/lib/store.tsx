"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { useForecast } from "./useForecast";
import { CITIES, type ModelKey } from "./format";
import type { CityForecast, ForecastResponse } from "./live";

type Ctx = { data: ForecastResponse | null; city: string; setCity: (c: string) => void;
  model: ModelKey; setModel: (m: ModelKey) => void; current?: CityForecast };
const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const data = useForecast();
  const [city, setCityState] = useState("Lahore");
  const [model, setModelState] = useState<ModelKey>("rnn");
  useEffect(() => {
    try {
      const c = localStorage.getItem("nb-city");
      if (c && CITIES.some((x) => x.name === c)) setCityState(c);
      const m = localStorage.getItem("nb-model");
      if (m === "rnn" || m === "lstm") setModelState(m);
    } catch { /* storage unavailable: keep defaults */ }
  }, []);
  const setCity = (c: string) => { setCityState(c); try { localStorage.setItem("nb-city", c); } catch {} };
  const setModel = (m: ModelKey) => { setModelState(m); try { localStorage.setItem("nb-model", m); } catch {} };
  const current = data?.cities.find((c) => c.city === city) ?? data?.cities.find((c) => c.city === "Lahore");
  return <AppCtx.Provider value={{ data, city, setCity, model, setModel, current }}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const v = useContext(AppCtx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
}
