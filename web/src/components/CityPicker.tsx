"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, MapPin } from "lucide-react";
import { useApp } from "@/lib/store";
import { avg, CITIES } from "@/lib/format";
import { levelOf, pmToAqi } from "@/lib/aqi";

export default function CityPicker() {
  const { data, city, setCity, model } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, []);
  const info = (name: string) => {
    const c = data?.cities.find((x) => x.city === name);
    if (!c) return null;
    const pm = avg(c[model].slice(0, 8));
    return { aqi: pmToAqi(pm), color: levelOf(pm).color };
  };
  const cur = CITIES.find((c) => c.name === city) ?? CITIES[0];
  const ci = info(city);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}
        className="flex min-w-[250px] items-center gap-3 rounded-full border border-line bg-card py-2.5 pl-4 pr-3 text-left text-sm font-semibold shadow-sm transition hover:border-teal/50 active:scale-[0.98]">
        <MapPin className="h-4 w-4 text-teal" />
        <span className="flex-1">{cur.label}</span>
        {ci && <span className="flex items-center gap-1.5 rounded-full bg-bg px-2 py-0.5 text-xs tabular-nums text-muted">
          <i className="h-2 w-2 rounded-full" style={{ background: ci.color }} />{ci.aqi}</span>}
        <ChevronDown className={`h-4 w-4 text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul role="listbox" initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }} transition={{ duration: 0.16 }}
            className="absolute left-0 z-40 mt-2 max-h-80 w-[280px] origin-top overflow-auto rounded-2xl border border-line bg-card p-1.5 shadow-[0_24px_48px_-16px_rgba(15,30,28,0.28)]">
            {CITIES.map((c) => {
              const i = info(c.name), sel = c.name === city;
              return (
                <li key={c.name} role="option" aria-selected={sel}>
                  <button type="button" onClick={() => { setCity(c.name); setOpen(false); }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${sel ? "bg-teal/10 font-semibold" : "hover:bg-bg"}`}>
                    <i className="h-2.5 w-2.5 rounded-full" style={{ background: i?.color ?? "#E4ECEA" }} />
                    <span className="flex-1">{c.label}</span>
                    {i && <span className="text-xs tabular-nums text-muted">AQI {i.aqi}</span>}
                    <Check className={`h-4 w-4 text-teal ${sel ? "opacity-100" : "opacity-0"}`} />
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
