import Link from "next/link";
import report from "@/lib/demo/report.json";
import { formatEnumLabel } from "@/lib/format";
import { CopyReportLink } from "../reports/[id]/CopyReportLink";

export const dynamic = "force-static";
export const metadata = { title: "Example analysis report" };

export default function DemoPage() {
  const { payload, commit_sha: sha } = report;
  const { health, structure } = payload.snapshot;
  return (
    <main className="mx-auto max-w-5xl space-y-8 px-6 py-10">
      <nav aria-label="Report navigation" className="flex flex-wrap justify-between gap-4">
        <Link href="/" className="text-accent">← RepoLens AI</Link>
        <Link href="/dashboard" prefetch={false} className="text-sm text-muted hover:text-foreground">Try live analysis →</Link>
      </nav>
      <header className="space-y-4">
        <p className="text-sm font-medium text-accent">Saved example report</p>
        <h1 className="break-all text-3xl font-semibold tracking-tight">{payload.repository}</h1>
        <p className="text-sm leading-relaxed text-muted">A real saved scan from {new Date(report.completed_at).toISOString().slice(0, 10)}. This example remains available while the live analysis service starts.</p>
        <a className="inline-block break-all font-mono text-sm text-muted underline" href={`${payload.url}/tree/${sha}`}>Commit {sha}</a>
        <CopyReportLink />
      </header>
      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="text-lg font-semibold">Technology stack</h2>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          {Object.entries(payload.stack).map(([group, values]) => <div key={group}>
            <h3 className="mb-2 text-sm text-muted">{formatEnumLabel(group.replace(/([A-Z])/g, " $1"))}</h3>
            <div className="flex flex-wrap gap-2">{values.length ? values.map(value => <span key={value} className="rounded-md bg-surface-raised px-3 py-1 text-sm">{formatEnumLabel(value)}</span>) : <p className="text-sm text-muted">None detected</p>}</div>
          </div>)}
        </div>
      </section>
      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="text-lg font-semibold">Project health <span className="ml-2 text-accent">{health.score}/100</span></h2>
        <ul className="mt-4 divide-y divide-border">{health.findings.map(finding => <li key={finding.category} className="flex justify-between gap-4 py-3 text-sm"><span>{finding.message}</span><span className="shrink-0 text-muted">+{finding.points}</span></li>)}</ul>
      </section>
      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="text-lg font-semibold">Repository structure</h2>
        <dl className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3">{Object.entries(structure).map(([key, value]) => <div key={key}><dt className="text-sm text-muted">{formatEnumLabel(key.replace(/([A-Z])/g, " $1"))}</dt><dd className="mt-1 font-mono text-xl">{value}</dd></div>)}</dl>
      </section>
      <section className="rounded-xl border border-border bg-surface p-6">
        <h2 className="text-lg font-semibold">File evidence</h2>
        <p className="mt-2 text-sm text-muted">Source files at the commit captured by this report.</p>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">{Object.entries(payload.evidence).map(([label, files]) => <div key={label}><h3 className="text-sm font-medium">{formatEnumLabel(label)}</h3><ul className="mt-2 space-y-2">{files.map(path => <li key={path}><a className="break-all text-sm text-accent hover:underline" href={`${payload.url}/blob/${sha}/${path.split("/").map(encodeURIComponent).join("/")}`}>{path}</a></li>)}</ul></div>)}</div>
      </section>
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <p className="text-sm text-muted">Ready to explore your own repository?</p>
        <Link href="/dashboard" prefetch={false} className="rounded-lg bg-accent px-5 py-3 font-medium text-background">Try live analysis</Link>
      </footer>
    </main>
  );
}
