"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { enqueue, history, type Run } from "@/lib/api/runs";
import { Button } from "@/components/ui/Button";

export function AnalyzeRepositoryButton({repositoryId, hasExistingAnalysis}: {
  repositoryId: string;
  hasExistingAnalysis: boolean;
}) {
  const router = useRouter();
  const [runs, setRuns] = useState<Run[]>([]);
  const [error, setError] = useState("");
  const [generation, refresh] = useState(0);
  const [pending, start] = useTransition();
  const active = runs.some(run => ["QUEUED", "RUNNING"].includes(run.status));

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    let sawActive = generation > 0;
    async function load() {
      const result = await history(repositoryId).catch(() => ({ok: false as const, message: "Could not load history."}));
      if (cancelled) return;
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setError("");
      setRuns(result.runs);
      if (result.runs.some(run => ["QUEUED", "RUNNING"].includes(run.status))) {
        sawActive = true;
        timer = setTimeout(load, 3000);
      } else if (sawActive) {
        router.refresh();
      }
    }
    void load();
    return () => { cancelled = true; clearTimeout(timer); };
  }, [repositoryId, generation, router]);

  function analyze() {
    start(async () => {
      try {
        const result = await enqueue(repositoryId);
        if (!result.ok) setError(result.message);
        else refresh(value => value + 1);
      } catch {
        setError("Could not queue analysis.");
      }
    });
  }
  const latest = runs.find(run => run.available);
  return <section className="space-y-4 rounded-xl border border-border bg-surface p-5">
    <div className="flex flex-wrap items-center justify-between gap-4">
    <div><h2 className="font-semibold">Repository analysis</h2><p className="mt-1 text-sm text-muted">Scan your project and explore the findings.</p></div>
    <div className="flex flex-wrap items-center gap-3">
    {latest && <Link className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:border-accent hover:text-accent" href={`/reports/${latest.id}`}>View & share report</Link>}
    <Button onClick={analyze} disabled={active || pending}>
        {active ? "Analysis in progress" : runs[0]?.status === "FAILED" ? "Retry analysis" : hasExistingAnalysis ? "Re-run analysis" : "Analyze repository"}
    </Button>
    </div></div>
    {error && <p role="alert">{error} <button className="underline" onClick={() => refresh(n => n + 1)}>Refresh history</button></p>}
    <details className="border-t border-border pt-3"><summary className="cursor-pointer text-sm text-muted">Analysis history ({runs.length})</summary>
    <ul aria-live="polite" className="mt-3 max-h-64 space-y-2 overflow-y-auto text-sm">
      {runs.map(run => <li key={run.id}>
        {new Date(run.created_at).toLocaleString()} · {run.status.toLowerCase()}{" "}
        {run.available && run.commit_sha && <Link className="text-accent underline" href={`/reports/${run.id}`}>Report · {run.commit_sha.slice(0, 8)}</Link>}
        {run.failure_message && <span> · {run.failure_message}</span>}
      </li>)}
    </ul></details>
  </section>;
}
