import { ArrowUpRight } from "lucide-react";
import Logo from "./Logo";

const LINKS = [["Forecast", "#forecast"], ["Health", "#health"], ["Cities", "#cities"],
  ["Models", "#models"], ["Data", "#data"], ["Resources", "#resources"]];

export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <nav className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full py-2.5 pl-3 pr-2.5 shadow-sm">
        <a href="#top" className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight" aria-label="NextBreath home">
          <Logo size={34} />
          <span>Next<span className="text-gradient">Breath</span></span>
        </a>
        <div className="hidden gap-6 text-sm font-medium text-muted md:flex">
          {LINKS.map(([l, h]) => <a key={h} href={h} className="transition hover:text-ink">{l}</a>)}
        </div>
        <a href="https://github.com/talhahSalman/nextbreath" target="_blank" rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90">
          GitHub <ArrowUpRight className="h-4 w-4" />
        </a>
      </nav>
    </header>
  );
}
