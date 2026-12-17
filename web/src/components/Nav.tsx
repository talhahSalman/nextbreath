"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Logo from "./Logo";
import { LINKS as URLS } from "@/lib/links";

const LINKS = [["Home", "/"], ["Forecast", "/forecast"], ["Health", "/health"], ["Cities", "/cities"],
  ["Models", "/models"], ["Data", "/data"], ["Resources", "/resources"]] as const;

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <nav className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-line bg-card/85 py-2 pl-3 pr-2 shadow-[0_12px_32px_-20px_rgba(15,30,28,0.25)] backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight transition-opacity hover:opacity-80">
          <Logo size={34} /><span>Next<span className="text-teal">Breath</span></span>
        </Link>
        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map(([l, h]) => {
            const active = path === h;
            return (
              <Link key={h} href={h} className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${active ? "text-ink" : "text-muted hover:text-ink"}`}>
                {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-teal/10" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                <span className="relative">{l}</span>
              </Link>
            );
          })}
        </div>
        <div className="flex items-center gap-1">
          <a href={URLS.github} target="_blank" rel="noreferrer" className="btn-primary hidden !py-2 sm:inline-flex">
            GitHub <ArrowUpRight className="h-4 w-4" />
          </a>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-label="Menu"
            className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-teal/10 md:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="glass mx-auto mt-2 max-w-6xl rounded-3xl p-2 md:hidden">
            {LINKS.map(([l, h]) => (
              <Link key={h} href={h} className={`block rounded-2xl px-4 py-3 text-sm font-medium transition ${path === h ? "bg-teal/10 text-ink" : "text-muted hover:bg-bg"}`}>{l}</Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
