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
  return <section className="space-y-3 rounded-lg border border-border p-4">
    <h2 className="font-semibold">Analysis history</h2>
    <Button onClick={analyze} disabled={active || pending}>
        {active ? "Analysis in progress" : runs[0]?.status === "FAILED" ? "Retry analysis" : hasExistingAnalysis ? "Re-run analysis" : "Analyze repository"}
    </Button>
    {error && <p role="alert">{error} <button className="underline" onClick={() => refresh(n => n + 1)}>Refresh history</button></p>}
    <ul aria-live="polite" className="space-y-2 text-sm">
      {runs.map(run => <li key={run.id}>
        {new Date(run.created_at).toLocaleString()} · {run.status.toLowerCase()}{" "}
        {run.available && run.commit_sha && <Link className="text-accent underline" href={`/reports/${run.id}`}>Report · {run.commit_sha.slice(0, 8)}</Link>}
        {run.failure_message && <span> · {run.failure_message}</span>}
      </li>)}
    </ul>
  </section>;
}
