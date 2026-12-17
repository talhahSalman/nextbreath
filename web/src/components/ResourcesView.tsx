"use client";
import { useCallback, useState } from "react";
import { BookOpen, Code, Database, FileText, Film, Package, Presentation, Share2 } from "lucide-react";
import Section from "./Section";
import PdfViewer from "./PdfViewer";
import { LINKS } from "@/lib/links";

type Item = { icon: React.ReactNode; title: string; text: string; href: string; pdf?: boolean };
const ITEMS: Item[] = [
  { icon: <Presentation />, title: "Presentation slides", text: "The project deck: problem, data, both models and results.", href: LINKS.presentation, pdf: true },
  { icon: <FileText />, title: "Project report", text: "Dataset, training challenges, both architectures and results.", href: LINKS.report, pdf: true },
  { icon: <Film />, title: "Video presentation", text: "Narrated walkthrough of the project on YouTube.", href: LINKS.video },
  { icon: <Code />, title: "GitHub repository", text: "Full source code, README and reproduction steps.", href: LINKS.github },
  { icon: <BookOpen />, title: "Notebooks", text: "Data collection, preprocessing, training and evaluation in Colab.", href: LINKS.notebooks },
  { icon: <Database />, title: "Dataset", text: "Raw and processed data plus collection metadata.", href: LINKS.dataset },
  { icon: <Package />, title: "Model weights", text: "Trained RNN and LSTM weights (.pt) and web-ready versions.", href: LINKS.models },
  { icon: <Share2 />, title: "LinkedIn post", text: "Project announcement with images and links.", href: LINKS.linkedin },
];

export default function ResourcesView() {
  const [open, setOpen] = useState<Item | null>(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <Section id="resources" eyebrow="Resources" title="Everything in one place"
      intro="Slides, report, video, code, data and model weights for NextBreath.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map((it) => {
          const ready = Boolean(it.href);
          const inner = (
            <>
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal/10 text-teal [&>svg]:h-5 [&>svg]:w-5">{it.icon}</span>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${ready ? "bg-teal/10 text-teal" : "bg-bg text-muted"}`}>
                  {ready ? (it.pdf ? "View" : "Open") : "Coming soon"}
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-bold">{it.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{it.text}</p>
            </>
          );
          if (!ready) return <div key={it.title} className="glass rounded-3xl p-6 opacity-70">{inner}</div>;
          if (it.pdf) return (
            <button key={it.title} type="button" onClick={() => setOpen(it)} className="glass card-hover rounded-3xl p-6 text-left active:scale-[0.98]">{inner}</button>
          );
          return <a key={it.title} href={it.href} target="_blank" rel="noreferrer" className="glass card-hover block rounded-3xl p-6 active:scale-[0.98]">{inner}</a>;
        })}
      </div>
      <PdfViewer src={open?.href ?? null} title={open?.title ?? ""} onClose={close} />
    </Section>
  );
}
