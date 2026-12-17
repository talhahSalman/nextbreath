import { ArrowUpRight } from "lucide-react";

const LINKS = [["Forecast", "#forecast"], ["Health", "#health"], ["Cities", "#cities"],
  ["Models", "#models"], ["Data", "#data"], ["Resources", "#resources"]];

export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <nav className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-3 shadow-sm">
        <a href="#top" className="flex items-center gap-2 font-display text-2xl">
          <span className="h-6 w-6 rounded-full"
            style={{ background: "radial-gradient(circle at 35% 30%, #BFE6F5, #7CC4E8 55%, #3AA69A)" }} />
          NextBreath
        </a>
        <div className="hidden gap-6 text-sm text-muted md:flex">
          {LINKS.map(([l, h]) => <a key={h} href={h} className="transition hover:text-ink">{l}</a>)}
        </div>
        <a href="https://github.com/talhahSalman/nextbreath" target="_blank" rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
          GitHub <ArrowUpRight className="h-4 w-4" />
        </a>
      </nav>
    </header>
  );
}
