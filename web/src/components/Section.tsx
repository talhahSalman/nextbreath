export default function Section({ id, eyebrow, title, intro, children }: { id: string; eyebrow: string;
  title: React.ReactNode; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-28 px-6 py-20">
      <div className="text-xs font-semibold uppercase tracking-[0.25em] text-teal">{eyebrow}</div>
      <h2 className="mt-3 font-display text-4xl font-bold tracking-tight md:text-5xl">{title}</h2>
      {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p>}
      <div className="mt-10">{children}</div>
    </section>
  );
}
