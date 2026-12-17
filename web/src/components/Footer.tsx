import Link from "next/link";
import Logo from "./Logo";
import { LINKS } from "@/lib/links";

const EXPLORE = [["Home", "/"], ["Forecast", "/forecast"], ["Health", "/health"], ["Cities", "/cities"],
  ["Models", "/models"], ["Data", "/data"], ["Resources", "/resources"]];
const PROJECT = [["GitHub repository", LINKS.github], ["Notebooks", LINKS.notebooks],
  ["Dataset", LINKS.dataset], ["Model weights", LINKS.models]];
const CREDITS = ["Open-Meteo air quality & weather API (CC BY 4.0)", "CAMS global atmospheric composition (Copernicus)",
  "ERA5 reanalysis (ECMWF)", "AQI levels: US EPA (2024 update)"];

const H = ({ children }: { children: React.ReactNode }) =>
  <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink">{children}</h4>;

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.4fr]">
        <div>
          <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-bold">
            <Logo size={32} /><span>Next<span className="text-teal">Breath</span></span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            72-hour smog forecasts and simple health advice for 11 cities across Pakistan, powered by an RNN and an LSTM trained from scratch.
          </p>
        </div>
        <div><H>Explore</H>
          <ul className="mt-4 space-y-2.5 text-sm">{EXPLORE.map(([l, h]) =>
            <li key={h}><Link href={h} className="text-muted transition-colors hover:text-teal">{l}</Link></li>)}</ul>
        </div>
        <div><H>Project</H>
          <ul className="mt-4 space-y-2.5 text-sm">{PROJECT.map(([l, h]) =>
            <li key={l}><a href={h} target="_blank" rel="noreferrer" className="text-muted transition-colors hover:text-teal">{l} ↗</a></li>)}</ul>
        </div>
        <div><H>Data &amp; credits</H>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">{CREDITS.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-xs text-muted md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Talha Salman. All rights reserved.</p>
          <p>General guidance only, not medical advice · Built with Next.js &amp; PyTorch</p>
        </div>
      </div>
    </footer>
  );
}
