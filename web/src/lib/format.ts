export type ModelKey = "rnn" | "lstm";
const d = (t: string) => new Date(t + ":00Z");
export const fmtHour = (t: string) => d(t).toLocaleString("en-US", { hour: "numeric", timeZone: "UTC" });
export const fmtDayHour = (t: string) => d(t).toLocaleString("en-US", { weekday: "short", hour: "numeric", timeZone: "UTC" });
export const fmtDate = (t: string) => d(t).toLocaleString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
export const CITIES = [
  { name: "Abbottabad", label: "Abbottabad" },
  { name: "Bahawalnagar", label: "Bahawalnagar" },
  { name: "Bahawalpur", label: "Bahawalpur" },
  { name: "Chitral", label: "Chitral" },
  { name: "Dera Ghazi Khan", label: "Dera Ghazi Khan" },
  { name: "Dera Ismail Khan", label: "Dera Ismail Khan" },
  { name: "Faisalabad", label: "Faisalabad" },
  { name: "Gilgit", label: "Gilgit" },
  { name: "Gujranwala", label: "Gujranwala" },
  { name: "Gwadar", label: "Gwadar" },
  { name: "Hyderabad", label: "Hyderabad" },
  { name: "Islamabad", label: "Islamabad / Rawalpindi" },
  { name: "Jacobabad", label: "Jacobabad" },
  { name: "Jhang", label: "Jhang" },
  { name: "Jhelum", label: "Jhelum" },
  { name: "Karachi", label: "Karachi" },
  { name: "Khuzdar", label: "Khuzdar" },
  { name: "Kohat", label: "Kohat" },
  { name: "Lahore", label: "Lahore" },
  { name: "Larkana", label: "Larkana" },
  { name: "Mardan", label: "Mardan" },
  { name: "Mianwali", label: "Mianwali" },
  { name: "Mingora", label: "Mingora (Swat)" },
  { name: "Mirpur Khas", label: "Mirpur Khas" },
  { name: "Mithi", label: "Mithi" },
  { name: "Multan", label: "Multan" },
  { name: "Nawabshah", label: "Nawabshah" },
  { name: "Panjgur", label: "Panjgur" },
  { name: "Peshawar", label: "Peshawar" },
  { name: "Quetta", label: "Quetta" },
  { name: "Rahim Yar Khan", label: "Rahim Yar Khan" },
  { name: "Sahiwal", label: "Sahiwal" },
  { name: "Sargodha", label: "Sargodha" },
  { name: "Sialkot", label: "Sialkot" },
  { name: "Sibi", label: "Sibi" },
  { name: "Skardu", label: "Skardu" },
  { name: "Sukkur", label: "Sukkur" },
  { name: "Thatta", label: "Thatta" },
  { name: "Turbat", label: "Turbat" },
  { name: "Vehari", label: "Vehari" },
  { name: "Zhob", label: "Zhob" },
];

export const fmtDay = (t: string) => d(t).toLocaleString("en-US", { weekday: "long", timeZone: "UTC" });
export const hourOf = (t: string) => d(t).getUTCHours();
