import Link from "next/link";
import report from "@/lib/demo/report.json";
import { formatEnumLabel } from "@/lib/format";

export const dynamic = "force-static";

export default function HomePage() {
  const { payload } = report;
  return (
    <main className="mx-auto max-w-5xl px-6 py-8 sm:py-12">
      <nav aria-label="Main navigation" className="flex items-center justify-between border-b border-border pb-6">
        <Link href="/" className="text-xl font-semibold">RepoLens<span className="text-accent"> AI</span></Link>
        <a href="https://github.com/ManSiege14/RepoLens-AI" className="text-sm text-muted hover:text-foreground">View source ↗</a>
      </nav>
      <section className="py-16 sm:py-24">
        <p className="mb-5 text-sm font-medium text-accent">GitHub repository intelligence</p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">Understand a project before you dive into its code.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">Explore its technology stack, inspect project health, and follow each finding back to the source.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/demo" className="rounded-lg bg-accent px-5 py-3 font-medium text-background hover:bg-accent-hover">Explore example report</Link>
          <Link href="/dashboard" prefetch={false} className="rounded-lg border border-border px-5 py-3 font-medium hover:border-accent">Try live analysis</Link>
        </div>
        <p className="mt-4 text-sm text-muted">The saved example opens immediately. Starting the live service can take about a minute.</p>
      </section>
      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div><p className="text-sm text-accent">Saved example</p><h2 className="mt-2 break-all font-mono text-xl">{payload.repository}</h2>
            <p className="mt-2 text-sm text-muted">Analyzed {new Date(report.completed_at).toISOString().slice(0, 10)} · Commit {report.commit_sha.slice(0, 8)}</p></div>
          <div className="text-right"><p className="font-mono text-3xl">{payload.snapshot.health.score}<span className="text-base text-muted">/100</span></p><p className="text-sm text-muted">Project health</p></div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {Object.values(payload.stack).flat().map(value => <span key={value} className="rounded-md bg-surface-raised px-3 py-1.5 text-sm">{formatEnumLabel(value)}</span>)}
        </div>
        <Link href="/demo" className="mt-6 inline-block text-sm font-medium text-accent">Read the report →</Link>
      </section>
      <section className="grid gap-8 py-12 sm:grid-cols-3">
        {[
          ["Inspect the stack", "Languages, frameworks, build tools and infrastructure detected from repository files."],
          ["Trace the evidence", "Open the exact file and Git commit behind a finding."],
          ["Track project changes", "Compare saved scans and explore AI summaries in the live app."],
        ].map(([title, text]) => <div key={title}><h2 className="font-semibold">{title}</h2><p className="mt-2 text-sm leading-relaxed text-muted">{text}</p></div>)}
      </section>
    </main>
  );
}
