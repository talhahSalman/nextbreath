import Link from "next/link";
import Logo from "./Logo";
import { LINKS } from "@/lib/links";

const EXPLORE = [["Home", "/"], ["Forecast", "/forecast"], ["Health", "/health"], ["Cities", "/cities"],
  ["Models", "/models"], ["Data", "/data"], ["Resources", "/resources"]];
const PROJECT = [["GitHub repository", LINKS.github], ["Notebooks", LINKS.notebooks],
  ["Dataset", LINKS.dataset], ["Model weights", LINKS.models]];
const CREDITS = ["Open-Meteo API (CC BY 4.0)", "CAMS global composition (Copernicus)",
  "ERA5 reanalysis (ECMWF)", "AQI levels: US EPA (2024)"];

const H = ({ children }: { children: React.ReactNode }) =>
  <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">{children}</h4>;
const linkCls = "text-[#9FB3AF] transition-colors hover:text-white";

export default function Footer() {
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr]">
        <div>
          <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-bold">
            <Logo size={32} /><span>Next<span className="text-teal">Breath</span></span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#9FB3AF]">
            72-hour smog forecasts and simple health advice for 11 cities across Pakistan, powered by an RNN and an LSTM trained from scratch.
          </p>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-xs text-[#9FB3AF]">
            <i className="h-1.5 w-1.5 rounded-full bg-teal" />Updated every 30 minutes
          </span>
        </div>
        <div><H>Explore</H>
          <ul className="mt-5 space-y-3 text-sm">{EXPLORE.map(([l, h]) =>
            <li key={h}><Link href={h} className={linkCls}>{l}</Link></li>)}</ul>
        </div>
        <div><H>Project</H>
          <ul className="mt-5 space-y-3 text-sm">{PROJECT.map(([l, h]) =>
            <li key={l}><a href={h} target="_blank" rel="noreferrer" className={linkCls}>{l}</a></li>)}</ul>
        </div>
        <div><H>Data &amp; credits</H>
          <ul className="mt-5 space-y-3 text-sm text-[#9FB3AF]">{CREDITS.map((c) => <li key={c}>{c}</li>)}</ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-xs text-[#9FB3AF] md:flex-row md:items-center md:justify-between">
          <p>© 2026 Talha Salman. All rights reserved.</p>
          <p>General guidance only, not medical advice · Built with Next.js &amp; PyTorch</p>
        </div>
      </div>
    </footer>
  );
}
