"use client";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";

export default function ModelToggle() {
  const { model, setModel } = useApp();
  return (
    <div className="flex rounded-full border border-line bg-card p-1 text-sm font-semibold shadow-sm" role="group" aria-label="Model">
      {(["rnn", "lstm"] as const).map((m) => (
        <button key={m} type="button" onClick={() => setModel(m)} aria-pressed={model === m}
          className={`relative rounded-full px-5 py-2 transition-colors ${model === m ? "text-white" : "text-muted hover:text-ink"}`}>
          {model === m && <motion.span layoutId="model-pill" className="absolute inset-0 rounded-full bg-ink"
            transition={{ type: "spring", stiffness: 500, damping: 35 }} />}
          <span className="relative">{m.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}
