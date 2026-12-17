"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Cigarette, ShieldCheck } from "lucide-react";
import map from "@/data/pakistan_map.json";
import { cigarettesPerDay, levelOf, LEVELS, maskAdvised, pmToAqi } from "@/lib/aqi";
import { avg } from "@/lib/format";
import { useApp } from "@/lib/store";
import Section from "./Section";

export default function PakistanMap() {
  const { data, model, setCity } = useApp();
  const router = useRouter();
  const [hover, setHover] = useState<string | null>(null);
  if (!data) return null;
  const W = map.width, H = map.height;
  const pts = map.cities as Record<string, number[]>;
  const cells = map.cells as Record<string, string>;
  const labels = (map as { labels?: Record<string, number[]> }).labels ?? {};
  const rows = data.cities.filter((c) => pts[c.city]).map((c) => {
    const f = c[model]; const pm = avg(f.slice(0, 8));
    return { c, f, pm, aqi: pmToAqi(pm), lvl: levelOf(pm), now: c.past[c.past.length - 1].pm, xy: pts[c.city] };
  }).sort((a, b) => b.aqi - a.aqi);
  const act = rows.find((r) => r.c.city === hover);
  const shown = act ?? rows[0];
  const tap = (city: string) => { if (hover !== city) { setHover(city); return; } setCity(city); router.push("/forecast"); };
  const open = (city: string) => { setCity(city); router.push("/forecast"); };
  const zoneOpacity = (city: string) => (hover === null ? 0.34 : hover === city ? 0.62 : 0.1);

  return (
    <Section id="map" eyebrow="Live air map" title="Pakistan's air, at a glance"
      intro={`Each zone takes the colour of its nearest city's forecast for the next 24 hours (${model.toUpperCase()}). Hover a zone or a city for details; click to open the full forecast.`}>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="glass relative rounded-3xl p-4 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div key={shown.c.city} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }} className="relative z-10 mb-4 rounded-2xl border border-line bg-card p-4 shadow-[0_16px_40px_-16px_rgba(15,30,28,0.3)] md:absolute md:left-5 md:top-5 md:mb-0 md:w-64">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-muted">#{rows.indexOf(shown) + 1} of {rows.length}{act ? "" : " · worst today"}</div>
                  <div className="font-display text-xl font-bold leading-tight">{shown.c.label}</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-3xl font-bold leading-none tabular-nums">{shown.aqi}</div>
                  <div className="text-[10px] uppercase tracking-widest text-muted">AQI</div>
                </div>
              </div>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                style={{ background: `color-mix(in oklab, ${shown.lvl.color} 22%, white)` }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: shown.lvl.color }} />{shown.lvl.label}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-bg py-2.5"><div className="font-bold tabular-nums">{shown.now.toFixed(0)}</div><div className="text-[10px] text-muted">Now µg/m³</div></div>
                <div className="rounded-xl bg-bg py-2.5"><div className="font-bold tabular-nums">{shown.pm.toFixed(0)}</div><div className="text-[10px] text-muted">Next 24h µg/m³</div></div>
              </div>
              <div className="mt-4 space-y-1.5 text-xs text-muted">
                <div className="flex items-center gap-2"><Cigarette className="h-3.5 w-3.5 text-teal" />≈ {cigarettesPerDay(shown.pm).toFixed(1)} cigarettes a day</div>
                <div className="flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 text-teal" />{maskAdvised(shown.pm, false) ? "Mask recommended outdoors" : "No mask needed"}</div>
              </div>
              <div className="mt-4 grid grid-cols-24 gap-[2px]">
                {shown.f.map((v, i) => <div key={i} className="h-3 rounded-[2px]" style={{ background: levelOf(v).color }} />)}
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-muted"><span>now</span><span>+72h</span></div>
              <button type="button" onClick={() => open(shown.c.city)}
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal transition hover:gap-2">
                Open full forecast <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          </AnimatePresence>
          <div className="relative" onMouseLeave={() => setHover(null)}>
            <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Map of Pakistan coloured by forecast air quality">
              <defs><clipPath id="pk-clip"><path d={map.d} /></clipPath></defs>
              <path d={map.d} fill="#F6F9F8" />
              <g clipPath="url(#pk-clip)">
                {rows.map((r) => (
                  <path key={r.c.city} d={cells[r.c.city]} fill={r.lvl.color} fillOpacity={zoneOpacity(r.c.city)}
                    stroke="#FFFFFF" strokeWidth="1.5" className="cursor-pointer" style={{ transition: "fill-opacity .25s" }}
                    onMouseEnter={() => setHover(r.c.city)} onClick={() => tap(r.c.city)} />
                ))}
              </g>
              <path d={map.d} fill="none" stroke="#9FB3AF" strokeWidth="1.5" strokeLinejoin="round" pointerEvents="none" />
              <g pointerEvents="none">
                {rows.map((r) => {
                  const [ax, ay] = r.xy, [lx, ly] = labels[r.c.city] ?? r.xy;
                  const moved = Math.hypot(lx - ax, ly - ay) > 3, dim = hover !== null && hover !== r.c.city;
                  return (
                    <g key={r.c.city} style={{ opacity: dim ? 0.45 : 1, transition: "opacity .25s" }}>
                      {moved && <line x1={ax} y1={ay} x2={lx} y2={ly} stroke={r.lvl.color} strokeWidth="1.5" />}
                      <circle cx={ax} cy={ay} r="3.5" fill={r.lvl.color} stroke="#FFFFFF" strokeWidth="1.5" />
                    </g>
                  );
                })}
              </g>
              {rows.map((r) => {
                const [x, y] = labels[r.c.city] ?? r.xy; const on = hover === r.c.city, dim = hover !== null && !on;
                return (
                  <g key={r.c.city} transform={`translate(${x} ${y})`} className="cursor-pointer"
                    style={{ opacity: dim ? 0.45 : 1, transition: "opacity .25s" }}
                    onMouseEnter={() => setHover(r.c.city)} onClick={() => tap(r.c.city)}>
                    {on && <circle r="24" fill="none" stroke={r.lvl.color} strokeWidth="2" className="map-pulse" />}
                    <circle r={on ? 17 : 13} fill="#FFFFFF" stroke={r.lvl.color} strokeWidth={on ? 4 : 3}
                      style={{ transition: "r .2s cubic-bezier(.22,1,.36,1)" }} />
                    <text y={on ? 4.5 : 3.8} textAnchor="middle" fontSize={on ? 12.5 : 10.5} fontWeight="700" fill="#0F1E1C"
                      pointerEvents="none">{r.aqi}</text>
                    {on && <text y="-28" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0F1E1C"
                      stroke="#FFFFFF" strokeWidth="5" paintOrder="stroke" pointerEvents="none">{r.c.label}</text>}
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
            {LEVELS.slice(0, 5).map((l) => (
              <span key={l.key} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />{l.label}</span>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted">Zones show the nearest forecast city, not measured borders. Boundaries: Natural Earth (de facto), for illustration only.</p>
        </div>

        <div className="glass max-h-[680px] overflow-auto rounded-3xl p-3">
          <div className="px-3 pb-2 pt-3 text-xs font-semibold uppercase tracking-widest text-muted">Ranked · worst to best</div>
          <ul>
            {rows.map((r, i) => (
              <li key={r.c.city}>
                <button type="button" onMouseEnter={() => setHover(r.c.city)} onMouseLeave={() => setHover(null)} onClick={() => open(r.c.city)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${hover === r.c.city ? "bg-teal/10" : "hover:bg-bg"}`}>
                  <span className="w-5 text-xs tabular-nums text-muted">{i + 1}</span>
                  <i className="h-2.5 w-2.5 rounded-full" style={{ background: r.lvl.color }} />
                  <span className="flex-1 font-semibold">{r.c.label}</span>
                  <span className="font-display font-bold tabular-nums">{r.aqi}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
