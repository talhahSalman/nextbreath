"use client";
import { useState } from "react";
import Hero from "./Hero";
import Ticker from "./Ticker";
import Forecast from "./Forecast";
import Health from "./Health";
import Cities from "./Cities";
import Arena from "./Arena";
import { useForecast } from "@/lib/useForecast";
import type { ModelKey } from "@/lib/format";

export default function Dashboard() {
  const data = useForecast();
  const [city, setCity] = useState("Lahore");
  const [model, setModel] = useState<ModelKey>("rnn");
  const c = data?.cities.find((x) => x.city === city);
  return (
    <>
      <Hero data={data} city={city} setCity={setCity} model={model} setModel={setModel} />
      <Ticker data={data} model={model} />
      <Forecast c={c} model={model} />
      <Health c={c} model={model} />
      <Cities data={data} model={model} setCity={setCity} />
      <Arena />
    </>
  );
}
