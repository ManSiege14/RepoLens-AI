"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { importRepositoryAction } from "@/lib/api/actions";
import { isValidGitHubUrl } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import type { RepositoryResponse } from "@/lib/api/types";

interface ImportRepositoryFormProps {
  compact?: boolean;
}

export function ImportRepositoryForm({ compact = false }: ImportRepositoryFormProps) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [imported, setImported] = useState<RepositoryResponse | undefined>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setImported(undefined);

    const trimmed = url.trim();

    if (!trimmed) {
      setError("Enter a GitHub repository URL.");
      return;
    }

    if (!isValidGitHubUrl(trimmed)) {
      setError(
        "Use https://github.com/owner/repository. Extra path segments and www.github.com are not accepted."
      );
      return;
    }

    startTransition(async () => {
      const response = await importRepositoryAction(trimmed);

      if (!response.ok) {
        setError(response.message);
        return;
      }

      setImported(response.data);
      setUrl("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <Card>
        {!compact && (
          <CardHeader>
            <CardTitle>Import repository</CardTitle>
            <CardDescription>
              Public GitHub URL only. If the repository is already imported, metadata is
              refreshed instead of creating a duplicate.
            </CardDescription>
          </CardHeader>
        )}
        <CardContent className={compact ? "py-4" : undefined}>
          {compact && (
            <p className="mb-3 text-sm font-medium text-foreground">
              Import a GitHub repository
            </p>
          )}
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Input
                  name="repository-url"
                  type="url"
                  label={compact ? undefined : "GitHub URL"}
                  placeholder="https://github.com/owner/repository"
                  value={url}
                  onChange={(event) => {
                    setUrl(event.target.value);
                    if (error) setError(undefined);
                  }}
                  error={error}
                  autoComplete="off"
                  spellCheck={false}
                  disabled={isPending}
                />
              </div>
              <Button type="submit" isLoading={isPending} className="sm:mb-px">
                {isPending ? "Importing…" : "Import"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {imported && (
        <Alert tone="success" title="Repository saved">
          <p>
            {imported.fullName} is in your catalog. Open it to run analysis.
          </p>
          <button
            type="button"
            className="mt-2 text-sm font-medium text-accent underline-offset-2 hover:underline"
            onClick={() => router.push(`/repositories/${imported.id}`)}
          >
            View {imported.fullName}
          </button>
        </Alert>
      )}
    </div>
  );
}
