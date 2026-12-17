"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { analyzeImportedRepositoryAction } from "@/lib/api/actions";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { TagList } from "@/components/ui/TagList";
import { uniqueSorted } from "@/lib/format";
import type { RepositoryAnalysisResponse } from "@/lib/api/types";

interface AnalyzeRepositoryButtonProps {
  repositoryId: string;
  htmlUrl: string;
  hasExistingAnalysis: boolean;
}

export function AnalyzeRepositoryButton({
  repositoryId,
  htmlUrl,
  hasExistingAnalysis,
}: AnalyzeRepositoryButtonProps) {
  const router = useRouter();
  const [error, setError] = useState<string | undefined>();
  const [result, setResult] = useState<RepositoryAnalysisResponse | undefined>();
  const [isPending, startTransition] = useTransition();

  function handleAnalyze() {
    setError(undefined);
    setResult(undefined);

    startTransition(async () => {
      const response = await analyzeImportedRepositoryAction(htmlUrl, repositoryId);

      if (!response.ok) {
        setError(response.message);
        return;
      }

      setResult(response.data.analysis);
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={handleAnalyze} isLoading={isPending}>
          {isPending
            ? "Analyzing…"
            : hasExistingAnalysis
              ? "Re-run analysis"
              : "Analyze repository"}
        </Button>
        <p className="max-w-xl text-xs text-muted">
          Clones the stored GitHub URL on the backend. This can take a minute for large
          repositories. Existing results are overwritten.
        </p>
      </div>

      {error && (
        <Alert tone="error" title="Analysis failed">
          {error}
        </Alert>
      )}

      {result && (
        <Alert tone="success" title="Stack analysis completed">
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-accent/80">
                Languages
              </p>
              <TagList values={uniqueSorted(result.languages)} category="language" />
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-accent/80">
                Frameworks
              </p>
              <TagList values={uniqueSorted(result.frameworks)} category="framework" />
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-accent/80">
                Build tools
              </p>
              <TagList values={uniqueSorted(result.buildTools)} category="build-tool" />
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-accent/80">
                Infrastructure
              </p>
              <TagList
                values={uniqueSorted(result.infrastructure)}
                category="infrastructure"
              />
            </div>
          </div>
        </Alert>
      )}
    </div>
  );
}
