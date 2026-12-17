export type Level = {
  key: string; label: string; color: string; pmMax: number; aqi: [number, number]; pmMin: number;
  general: string; sensitive: string;
};

// US EPA PM2.5 breakpoints (2024 update)
export const LEVELS: Level[] = [
  { key: "good", label: "Good", color: "#6CCB8E", pmMin: 0, pmMax: 9.0, aqi: [0, 50],
    general: "Great air. Enjoy time outside.",
    sensitive: "No special precautions needed." },
  { key: "moderate", label: "Moderate", color: "#F2C94C", pmMin: 9.1, pmMax: 35.4, aqi: [51, 100],
    general: "Air is acceptable for most people.",
    sensitive: "Unusually sensitive people should limit long or intense outdoor exercise." },
  { key: "usg", label: "Unhealthy for sensitive groups", color: "#F2994A", pmMin: 35.5, pmMax: 55.4, aqi: [101, 150],
    general: "Most people are fine. Cut back on long, intense outdoor exercise if you notice symptoms.",
    sensitive: "Children, older adults, pregnant women and people with asthma, COPD or heart disease should shorten outdoor time and keep their reliever medicine nearby." },
  { key: "unhealthy", label: "Unhealthy", color: "#EB6A6A", pmMin: 55.5, pmMax: 125.4, aqi: [151, 200],
    general: "Limit time outdoors. Wear a well-fitted N95/KN95 mask outside and keep windows closed.",
    sensitive: "Avoid outdoor activity. Stay indoors with windows closed and use an air purifier if you have one." },
  { key: "very", label: "Very unhealthy", color: "#9B6ADB", pmMin: 125.5, pmMax: 225.4, aqi: [201, 300],
    general: "Avoid outdoor activity. Wear an N95 if you must go out. Keep doors and windows shut.",
    sensitive: "Stay indoors. Follow your doctor's action plan and get medical help if breathing gets worse." },
  { key: "hazardous", label: "Hazardous", color: "#8E3B46", pmMin: 225.5, pmMax: 325.4, aqi: [301, 500],
    general: "Health emergency conditions. Everyone should stay indoors.",
    sensitive: "Remain indoors with minimal activity. Seek urgent care for chest pain or difficulty breathing." },
];

export function levelOf(pm: number): Level {
  const v = Math.max(0, Math.round(pm * 10) / 10);
  return LEVELS.find((l) => v <= l.pmMax) ?? LEVELS[LEVELS.length - 1];
}

export function levelIndex(pm: number): number {
  return LEVELS.indexOf(levelOf(pm));
}

export function pmToAqi(pm: number): number {
  const v = Math.max(0, Math.round(pm * 10) / 10);
  if (v > 325.4) return 500;
  const l = levelOf(v);
  const [aLo, aHi] = l.aqi;
  return Math.round(((aHi - aLo) / (l.pmMax - l.pmMin)) * (v - l.pmMin) + aLo);
}

/** Berkeley Earth estimate: 22 µg/m³ of PM2.5 for a day ≈ 1 cigarette */
export const UG_PER_CIGARETTE = 22;
export function cigarettesPerDay(avgPm: number): number {
  return Math.max(0, avgPm / UG_PER_CIGARETTE);
}

export const GROUPS = [
  { key: "children", label: "Children" },
  { key: "elderly", label: "Older adults" },
  { key: "pregnant", label: "Pregnant women" },
  { key: "asthma", label: "Asthma / COPD" },
  { key: "heart", label: "Heart patients" },
] as const;

export const maskAdvised = (pm: number, sensitive: boolean) =>
  levelIndex(pm) >= (sensitive ? 2 : 3);
export const windowsOk = (pm: number) => pm <= 35.4;
