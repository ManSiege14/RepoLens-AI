import type { Metadata } from "next";
import { ImportRepositoryForm } from "@/components/repositories/ImportRepositoryForm";
import { RepositoryFilters } from "@/components/repositories/RepositoryFilters";
import { RepositoryTable } from "@/components/repositories/RepositoryTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { Alert } from "@/components/ui/Alert";
import { Pagination } from "@/components/ui/Pagination";
import { ApiError, isApiConfigured } from "@/lib/api/client";
import { listRepositories } from "@/lib/api/repositories";
import { buildPageHref } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Repositories",
};

export const dynamic = "force-dynamic";

interface RepositoriesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value || undefined;
}

export default async function RepositoriesPage({
  searchParams,
}: RepositoriesPageProps) {
  const params = await searchParams;
  const query = first(params.query);
  const owner = first(params.owner);
  const language = first(params.language);
  const visibility = first(params.visibility);
  const page = Math.max(0, Number(first(params.page) ?? 0) || 0);
  const size = 12;

  if (!isApiConfigured()) {
    return (
      <div className="space-y-6">
        <Header />
        <Alert tone="warning" title="Service unavailable">
          The service is not configured yet. Please check again later.
        </Alert>
      </div>
    );
  }

  let list;
  try {
    list = await listRepositories({
      query,
      owner,
      language,
      visibility,
      page,
      size,
      sort: "updatedAt,desc",
    });
  } catch (error) {
    const message =
      error instanceof ApiError
        ? error.message
        : "Unable to load repositories from the backend.";

    return (
      <div className="space-y-6">
        <Header />
        <Alert tone="error" title="Failed to load repositories">
          {message}
        </Alert>
      </div>
    );
  }

  const hrefForPage = (nextPage: number) =>
    buildPageHref("/repositories", params, { page: nextPage });

  const hasFilters = Boolean(query || owner || language || visibility);

  return (
    <div className="space-y-6">
      <Header />
      <ImportRepositoryForm compact />
      <RepositoryFilters
        query={query}
        owner={owner}
        language={language}
        visibility={visibility}
      />

      {list.content.length === 0 ? (
        <EmptyState
          title={hasFilters ? "No repositories match" : "Catalog is empty"}
          description={
            hasFilters
              ? "Clear filters or import a GitHub repository."
              : "Import a public GitHub URL to see it here."
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted">
            <span className="font-mono text-foreground tabular-nums">{list.totalElements}</span>{" "}
            {list.totalElements === 1 ? "repository" : "repositories"}
          </p>
          <RepositoryTable repositories={list.content} />
          <Pagination
            page={list.page}
            totalPages={list.totalPages}
            hrefForPage={hrefForPage}
          />
        </>
      )}
    </div>
  );
}

function Header() {
  return (
    <header>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Repositories
      </h1>
      <p className="mt-1 text-sm text-muted">
        Search, filter, and open imported GitHub repositories.
      </p>
    </header>
  );
}
