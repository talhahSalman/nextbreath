import meta from "@/data/meta.json";
import site from "@/data/site_data.json";
import rnnJson from "@/data/rnn.json";
import lstmJson from "@/data/lstm.json";
import { forward, type ModelJSON } from "./model";

export const CITY_INFO = [
  { name: "Abbottabad", label: "Abbottabad", lat: 34.1688, lon: 73.2215 },
  { name: "Bahawalnagar", label: "Bahawalnagar", lat: 29.9987, lon: 73.2536 },
  { name: "Bahawalpur", label: "Bahawalpur", lat: 29.3956, lon: 71.6836 },
  { name: "Chitral", label: "Chitral", lat: 35.8518, lon: 71.7864 },
  { name: "Dera Ghazi Khan", label: "Dera Ghazi Khan", lat: 30.0459, lon: 70.6403 },
  { name: "Dera Ismail Khan", label: "Dera Ismail Khan", lat: 31.8626, lon: 70.9019 },
  { name: "Faisalabad", label: "Faisalabad", lat: 31.4504, lon: 73.135 },
  { name: "Gilgit", label: "Gilgit", lat: 35.9208, lon: 74.308 },
  { name: "Gujranwala", label: "Gujranwala", lat: 32.1877, lon: 74.1945 },
  { name: "Gwadar", label: "Gwadar", lat: 25.1264, lon: 62.3225 },
  { name: "Hyderabad", label: "Hyderabad", lat: 25.396, lon: 68.3578 },
  { name: "Islamabad", label: "Islamabad / Rawalpindi", lat: 33.6844, lon: 73.0479 },
  { name: "Jacobabad", label: "Jacobabad", lat: 28.2769, lon: 68.4514 },
  { name: "Jhang", label: "Jhang", lat: 31.2681, lon: 72.3181 },
  { name: "Jhelum", label: "Jhelum", lat: 32.9405, lon: 73.7276 },
  { name: "Karachi", label: "Karachi", lat: 24.8607, lon: 67.0011 },
  { name: "Khuzdar", label: "Khuzdar", lat: 27.8, lon: 66.6167 },
  { name: "Kohat", label: "Kohat", lat: 33.5869, lon: 71.4429 },
  { name: "Lahore", label: "Lahore", lat: 31.5204, lon: 74.3587 },
  { name: "Larkana", label: "Larkana", lat: 27.557, lon: 68.2264 },
  { name: "Mardan", label: "Mardan", lat: 34.1986, lon: 72.0404 },
  { name: "Mianwali", label: "Mianwali", lat: 32.5839, lon: 71.537 },
  { name: "Mingora", label: "Mingora (Swat)", lat: 34.7717, lon: 72.3602 },
  { name: "Mirpur Khas", label: "Mirpur Khas", lat: 25.5276, lon: 69.0111 },
  { name: "Mithi", label: "Mithi", lat: 24.736, lon: 69.797 },
  { name: "Multan", label: "Multan", lat: 30.1575, lon: 71.5249 },
  { name: "Nawabshah", label: "Nawabshah", lat: 26.2442, lon: 68.41 },
  { name: "Panjgur", label: "Panjgur", lat: 26.9644, lon: 64.0903 },
  { name: "Peshawar", label: "Peshawar", lat: 34.0151, lon: 71.5249 },
  { name: "Quetta", label: "Quetta", lat: 30.1798, lon: 66.975 },
  { name: "Rahim Yar Khan", label: "Rahim Yar Khan", lat: 28.4202, lon: 70.2952 },
  { name: "Sahiwal", label: "Sahiwal", lat: 30.6682, lon: 73.1114 },
  { name: "Sargodha", label: "Sargodha", lat: 32.0836, lon: 72.6711 },
  { name: "Sialkot", label: "Sialkot", lat: 32.4945, lon: 74.5229 },
  { name: "Sibi", label: "Sibi", lat: 29.543, lon: 67.8773 },
  { name: "Skardu", label: "Skardu", lat: 35.2971, lon: 75.6333 },
  { name: "Sukkur", label: "Sukkur", lat: 27.7052, lon: 68.8574 },
  { name: "Thatta", label: "Thatta", lat: 24.7461, lon: 67.9243 },
  { name: "Turbat", label: "Turbat", lat: 26.0031, lon: 63.0544 },
  { name: "Vehari", label: "Vehari", lat: 30.0445, lon: 72.3556 },
  { name: "Zhob", label: "Zhob", lat: 31.3417, lon: 69.4486 },
];

export type CityForecast = {
  city: string; label: string; source: "live" | "snapshot"; note?: string;
  lastObserved: string; past: { t: string; pm: number }[];
  times: string[]; rnn: number[]; lstm: number[]; actual?: number[];
};
export type ForecastResponse = { generatedAt: string; source: "live" | "snapshot" | "mixed"; cities: CityForecast[] };

const FEATURES = meta.features as string[];
const SCALER = meta.scaler as Record<string, { mean: number; std: number }>;
const IN = meta.input_steps, TGT = meta.target_index, PHASE = meta.native_phase_hour;
const S = SCALER["log_pm25"];
const RNN = rnnJson as unknown as ModelJSON;
const LSTM = lstmJson as unknown as ModelJSON;

const AQ_VARS = "pm2_5,pm10,carbon_monoxide,nitrogen_dioxide";
const WX_VARS = "temperature_2m,relative_humidity_2m,dew_point_2m,wind_speed_10m,wind_direction_10m,precipitation,surface_pressure";
const KEYS = ["pm25", "pm10", "co", "no2", "temp", "rh", "dew", "ws", "wd", "precip", "pres"] as const;
type Row = { t: string } & Record<(typeof KEYS)[number], number | null>;

const r1 = (v: number) => Math.round(v * 10) / 10;
const ms = (t: string) => Date.parse(t + ":00Z");
const fmt = (m: number) => new Date(m).toISOString().slice(0, 16);
const pktNowKey = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 13);
const toPm = (y: number) => Math.max(0, r1(Math.expm1(y * S.std + S.mean)));

async function getJSON(base: string, vars: string, extra: Record<string, string> = {}) {
  const p = new URLSearchParams({
    latitude: CITY_INFO.map((c) => c.lat).join(","), longitude: CITY_INFO.map((c) => c.lon).join(","),
    hourly: vars, timezone: "Asia/Karachi", past_days: "9", forecast_days: "1", ...extra,
  });
  const r = await fetch(`${base}?${p}`, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status} from ${base}`);
  const j = await r.json();
  return (Array.isArray(j) ? j : [j]) as { hourly: Record<string, (number | null)[]> & { time: string[] } }[];
}

function buildInput(aq: any, wx: any, city: string) {
  const now = pktNowKey();
  const wIdx = new Map<string, number>(wx.hourly.time.map((t: string, i: number) => [t, i]));
  let rows: Row[] = [];
  aq.hourly.time.forEach((t: string, i: number) => {
    const j = wIdx.get(t);
    if (j === undefined || t.slice(0, 13) > now) return;
    const a = aq.hourly, w = wx.hourly;
    rows.push({ t, pm25: a.pm2_5[i], pm10: a.pm10[i], co: a.carbon_monoxide[i], no2: a.nitrogen_dioxide[i],
      temp: w.temperature_2m[j], rh: w.relative_humidity_2m[j], dew: w.dew_point_2m[j], ws: w.wind_speed_10m[j],
      wd: w.wind_direction_10m[j], precip: w.precipitation[j], pres: w.surface_pressure[j] });
  });
  for (const k of KEYS) {                       // fill gaps forward, then backward
    let last: number | null = null;
    for (const r of rows) { if (r[k] == null) r[k] = last; else last = r[k]; }
    last = null;
    for (let i = rows.length - 1; i >= 0; i--) { if (rows[i][k] == null) rows[i][k] = last; else last = rows[i][k]; }
  }
  rows = rows.filter((r) => KEYS.every((k) => r[k] != null));
  const n = rows.map((r) => {
    const rad = ((r.wd as number) * Math.PI) / 180;
    return { ...r, u: -(r.ws as number) * Math.sin(rad), v: -(r.ws as number) * Math.cos(rad) };
  });
  const roll = (i: number, k: "temp" | "rh" | "dew" | "pres" | "u" | "v" | "precip", sum = false) => {
    const w = n.slice(Math.max(0, i - 2), i + 1).map((r) => r[k] as number);
    const s = w.reduce((a, b) => a + b, 0);
    return sum ? s : s / w.length;
  };
  const sm = n.map((r, i) => ({ ...r, temp: roll(i, "temp"), rh: roll(i, "rh"), dew: roll(i, "dew"),
    pres: roll(i, "pres"), u: roll(i, "u"), v: roll(i, "v"), precip: roll(i, "precip", true) }))
    .filter((r) => new Date(ms(r.t)).getUTCHours() % 3 === PHASE);
  const win = sm.slice(-IN);
  if (win.length < IN) throw new Error(`only ${win.length} steps of data`);
  for (let i = 1; i < win.length; i++)
    if (ms(win[i].t) - ms(win[i - 1].t) !== 3 * 3600e3) throw new Error("gap in recent data");

  const x = win.map((r) => {
    const d = new Date(ms(r.t)), hr = d.getUTCHours();
    const doy = Math.floor((ms(r.t) - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5) + 1;
    const vals: Record<string, number> = {
      log_pm25: Math.log1p(r.pm25 as number), log_pm10: Math.log1p(r.pm10 as number),
      log_carbon_monoxide: Math.log1p(r.co as number), log_nitrogen_dioxide: Math.log1p(r.no2 as number),
      temperature_2m: r.temp, relative_humidity_2m: r.rh, dew_point_2m: r.dew,
      wind_u: r.u, wind_v: r.v, log_precip: Math.log1p(Math.max(0, r.precip)), surface_pressure: r.pres,
      hour_sin: Math.sin((2 * Math.PI * hr) / 24), hour_cos: Math.cos((2 * Math.PI * hr) / 24),
      doy_sin: Math.sin((2 * Math.PI * doy) / 365.25), doy_cos: Math.cos((2 * Math.PI * doy) / 365.25),
    };
    for (const c of meta.cities as string[]) vals[`city_${c}`] = c === city ? 1 : 0;
    return FEATURES.map((f) => (SCALER[f] ? (vals[f] - SCALER[f].mean) / SCALER[f].std : vals[f]));
  });
  return { x, win };
}

function snapshot(city: string, label: string, note?: string): CityForecast {
  const ex = (site.examples as any[]).filter((e) => e.city === city).sort((a, b) => (a.start < b.start ? 1 : -1))[0];
  return { city, label, source: "snapshot", note, lastObserved: ex.past_times[ex.past_times.length - 1],
    past: ex.past_times.map((t: string, i: number) => ({ t, pm: ex.past[i] })),
    times: ex.future_times, rnn: ex.rnn, lstm: ex.lstm, actual: ex.actual };
}

export async function getForecasts(): Promise<ForecastResponse> {
  let aqAll: any[] | null = null, wxAll: any[] | null = null, fetchErr = "";
  try {
    [aqAll, wxAll] = await Promise.all([
      getJSON("https://air-quality-api.open-meteo.com/v1/air-quality", AQ_VARS, { domains: "cams_global" }),
      getJSON("https://api.open-meteo.com/v1/forecast", WX_VARS),
    ]);
  } catch (e) { fetchErr = String(e); }

  const cities = CITY_INFO.map((c, i): CityForecast => {
    if (!aqAll || !wxAll) return snapshot(c.name, c.label, fetchErr);
    try {
      const { x, win } = buildInput(aqAll[i], wxAll[i], c.name);
      const last = ms(win[win.length - 1].t);
      return { city: c.name, label: c.label, source: "live", lastObserved: win[win.length - 1].t,
        past: win.map((r) => ({ t: r.t, pm: r1(r.pm25 as number) })),
        times: Array.from({ length: meta.horizon_steps }, (_, k) => fmt(last + (k + 1) * 3 * 3600e3)),
        rnn: forward(RNN, x, TGT).map(toPm), lstm: forward(LSTM, x, TGT).map(toPm) };
    } catch (e) { return snapshot(c.name, c.label, String(e)); }
  });
  const live = cities.filter((c) => c.source === "live").length;
  return { generatedAt: new Date().toISOString(),
    source: live === cities.length ? "live" : live === 0 ? "snapshot" : "mixed", cities };
}
