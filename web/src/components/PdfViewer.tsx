"use client";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, ExternalLink, X } from "lucide-react";

export default function PdfViewer({ src, title, onClose }: { src: string | null; title: string; onClose: () => void }) {
  useEffect(() => {
    if (!src) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", key);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = prev; };
  }, [src, onClose]);

  return (
    <AnimatePresence>
      {src && (
        <motion.div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-3 md:p-8"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={title}
            className="flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-2xl"
            initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
              <h3 className="truncate font-display text-lg font-bold">{title}</h3>
              <div className="flex items-center gap-2">
                <a href={src} target="_blank" rel="noreferrer" className="btn-ghost !px-3.5 !py-2"><ExternalLink className="h-4 w-4" /><span className="hidden sm:inline">Open in new tab</span></a>
                <a href={src} download className="btn-ghost !px-3.5 !py-2"><Download className="h-4 w-4" /><span className="hidden sm:inline">Download</span></a>
                <button type="button" onClick={onClose} aria-label="Close"
                  className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-bg active:scale-95"><X className="h-5 w-5" /></button>
              </div>
            </div>
            <iframe src={`${src}#view=FitH`} title={title} className="h-full w-full flex-1 bg-bg" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
