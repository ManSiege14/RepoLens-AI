import Link from "next/link";

export function LiveServiceLoading() {
  return <div className="mx-auto max-w-3xl space-y-5 px-6 py-16">
    <Link href="/" className="text-sm text-accent">← RepoLens AI</Link>
    <h1 className="text-2xl font-semibold" role="status">Connecting to the live service…</h1>
    <p className="text-muted">The free analysis service may take about a minute to start. You can explore a saved report while you wait.</p>
    <Link href="/demo" className="inline-block rounded-lg border border-border px-4 py-2 text-accent">Explore example report</Link>
  </div>;
}
