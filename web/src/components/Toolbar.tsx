"use client";
import CityPicker from "./CityPicker";
import ModelToggle from "./ModelToggle";
import { useApp } from "@/lib/store";
import { fmtDayHour } from "@/lib/format";

export default function Toolbar() {
  const { data, current } = useApp();
  const live = data && data.source !== "snapshot";
  return (
    <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-6 pt-28">
      <CityPicker /><ModelToggle />
      <span className="ml-auto inline-flex items-center gap-2 text-xs font-medium text-muted">
        <i className={`h-2 w-2 rounded-full ${live ? "animate-pulse bg-teal" : "bg-amber-400"}`} />
        {data ? (live ? `Live · updated ${current ? fmtDayHour(current.lastObserved) : ""}` : "Saved forecast") : "Loading…"}
      </span>
    </div>
  );
}
