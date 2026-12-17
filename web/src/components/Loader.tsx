"use client";
import { motion } from "framer-motion";

export default function Loader({ text = "Reading the air…" }: { text?: string }) {
  const t = { duration: 1.8, repeat: Infinity, ease: "easeOut" as const };
  return (
    <div className="flex flex-col items-center gap-5" role="status" aria-live="polite">
      <div className="relative h-16 w-16">
        <motion.span className="absolute inset-0 rounded-full border-2 border-teal" animate={{ scale: [1, 1.7], opacity: [0.6, 0] }} transition={t} />
        <motion.span className="absolute inset-0 rounded-full border-2 border-teal" animate={{ scale: [1, 1.7], opacity: [0.6, 0] }} transition={{ ...t, delay: 0.9 }} />
        <motion.span className="absolute inset-3 rounded-full bg-teal" animate={{ scale: [0.85, 1, 0.85] }} transition={{ ...t, ease: "easeInOut" }} />
      </div>
      <p className="text-sm font-medium text-muted">{text}</p>
    </div>
  );
}
