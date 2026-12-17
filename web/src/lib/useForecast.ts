"use client";
import { useEffect, useState } from "react";
import type { ForecastResponse } from "./live";
import { snapshotResponse } from "./snapshot";

export function useForecast() {
  const [data, setData] = useState<ForecastResponse | null>(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/forecast")
      .then((r) => { if (!r.ok) throw new Error("bad status"); return r.json(); })
      .then((d: ForecastResponse) => { if (alive) setData(d); })
      .catch(() => { if (alive) setData(snapshotResponse()); });
    return () => { alive = false; };
  }, []);
  return data;
}
