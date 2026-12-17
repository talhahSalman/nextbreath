import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[78vh] max-w-xl flex-col items-center justify-center px-6 pt-28 text-center">
      <div className="font-display text-[110px] font-bold leading-none tracking-tight text-teal md:text-[140px]">404</div>
      <h1 className="mt-4 font-display text-3xl font-bold">This page drifted away</h1>
      <p className="mt-3 leading-relaxed text-muted">
        Like smog on a windy day, the page you&apos;re looking for has cleared out. Let&apos;s get you back to fresh air.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Back to home</Link>
        <Link href="/forecast" className="btn-ghost">See the forecast</Link>
      </div>
    </section>
  );
}
