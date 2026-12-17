"use client";
import { useState } from "react";
import Hero from "./Hero";
import { useForecast } from "@/lib/useForecast";
import type { ModelKey } from "@/lib/format";

export default function Dashboard() {
  const data = useForecast();
  const [city, setCity] = useState("Lahore");
  const [model, setModel] = useState<ModelKey>("rnn");
  return (
    <>
      <Hero data={data} city={city} setCity={setCity} model={model} setModel={setModel} />
    </>
  );
}
