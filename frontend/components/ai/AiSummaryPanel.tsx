"use client";

import { useState, useTransition } from "react";
import { generateAiSummaryAction } from "@/lib/api/actions";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import type { AiStatusResponse, AiSummaryResponse } from "@/lib/api/types";

interface AiSummaryPanelProps {
  repositoryId: string;
  hasSnapshot: boolean;
  aiStatus: AiStatusResponse | null;
}

export function AiSummaryPanel({
  repositoryId,
  hasSnapshot,
  aiStatus,
}: AiSummaryPanelProps) {
  const [error, setError] = useState<string | undefined>();
  const [summary, setSummary] = useState<AiSummaryResponse | undefined>();
  const [isPending, startTransition] = useTransition();

  const aiAvailable = Boolean(aiStatus?.aiAvailable);

  function handleGenerate() {
    setError(undefined);
    setSummary(undefined);

    startTransition(async () => {
      const response = await generateAiSummaryAction(repositoryId);
      if (!response.ok) {
        setError(response.message);
        return;
      }
      setSummary(response.data);
    });
  }

  return (
    <div className="space-y-4">
      {!aiStatus && (
        <Alert tone="warning" title="AI status unavailable">
          The backend did not return provider status. Summary generation may fail until
          GET /api/ai/status succeeds.
        </Alert>
      )}

      {aiStatus && !aiAvailable && (
        <Alert tone="warning" title="AI is disabled">
          No provider is available. Enable GEMINI_ENABLED and GEMINI_API_KEY on the
          backend. RepoLens does not invent summaries in the UI.
        </Alert>
      )}

      {!hasSnapshot && (
        <Alert tone="info">
          AI summaries use snapshot analysis facts only. Run analysis first.
        </Alert>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          onClick={handleGenerate}
          isLoading={isPending}
          disabled={!hasSnapshot || !aiAvailable}
        >
          {isPending ? "Generating…" : "Generate AI summary"}
        </Button>
        <p className="text-xs text-muted">
          Calls POST /api/ai/summary with this repository id. Output is whatever the
          provider returns.
        </p>
      </div>

      {error && (
        <Alert tone="error" title="Summary failed">
          {error}
        </Alert>
      )}

      {summary && (
        <div className="space-y-4">
          <p className="text-sm leading-6 text-foreground/90">{summary.summary}</p>
          <SummaryList title="Strengths" items={summary.strengths} />
          <SummaryList title="Concerns" items={summary.concerns} />
          <SummaryList title="Recommendations" items={summary.recommendations} />
        </div>
      )}
    </div>
  );
}

function SummaryList({ title, items }: { title: string; items: string[] }) {
  if (!items?.length) {
    return (
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{title}</p>
        <p className="mt-1 text-sm text-muted">None returned by the provider.</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{title}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground/85">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
