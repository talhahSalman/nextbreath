export type ModelKey = "rnn" | "lstm";
const d = (t: string) => new Date(t + ":00Z");
export const fmtHour = (t: string) => d(t).toLocaleString("en-US", { hour: "numeric", timeZone: "UTC" });
export const fmtDayHour = (t: string) => d(t).toLocaleString("en-US", { weekday: "short", hour: "numeric", timeZone: "UTC" });
export const fmtDate = (t: string) => d(t).toLocaleString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
export const CITIES = [
  { name: "Lahore", label: "Lahore" }, { name: "Karachi", label: "Karachi" },
  { name: "Islamabad", label: "Islamabad / Rawalpindi" }, { name: "Faisalabad", label: "Faisalabad" },
  { name: "Multan", label: "Multan" }, { name: "Peshawar", label: "Peshawar" },
  { name: "Quetta", label: "Quetta" }, { name: "Gujranwala", label: "Gujranwala" },
  { name: "Sialkot", label: "Sialkot" }, { name: "Hyderabad", label: "Hyderabad" },
  { name: "Bahawalpur", label: "Bahawalpur" },
];

export const fmtDay = (t: string) => d(t).toLocaleString("en-US", { weekday: "long", timeZone: "UTC" });
export const hourOf = (t: string) => d(t).getUTCHours();
