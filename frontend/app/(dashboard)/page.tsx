import Link from "next/link";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { ImportRepositoryForm } from "@/components/repositories/ImportRepositoryForm";
import { RepositoryTable } from "@/components/repositories/RepositoryTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { Alert } from "@/components/ui/Alert";
import { isApiConfigured, toErrorMessage } from "@/lib/api/client";
import { getDashboardStats } from "@/lib/api/dashboard";
import { mapDashboardStatsToStatCards } from "@/lib/api/mappers";
import { listRepositories } from "@/lib/api/repositories";
import { RetryDashboardButton } from "./RetryDashboardButton";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!isApiConfigured()) {
    return (
      <div className="space-y-6">
        <PageHeader />
        <Alert tone="warning" title="API not configured">
          Set NEXT_PUBLIC_API_BASE_URL to your RepoLens backend, for example
          http://localhost:8080 for local development.
        </Alert>
      </div>
    );
  }

  const [stats, repositories] = await Promise.allSettled([
    getDashboardStats(),
    listRepositories({ page: 0, size: 8, sort: "updatedAt,desc" }),
  ]);

  if (stats.status === "rejected" && repositories.status === "rejected") {
    return (
      <div className="space-y-6">
        <PageHeader />
        <Alert tone="error" title="Failed to load dashboard">
          {toErrorMessage(stats.reason)}
          <RetryDashboardButton />
        </Alert>
      </div>
    );
  }

  const isEmpty = stats.status === "fulfilled"
    ? stats.value.repositoryCount === 0
    : repositories.status === "fulfilled" && repositories.value.totalElements === 0;

  return (
    <div className="space-y-8">
      <PageHeader />

      {isEmpty ? (
        <EmptyState
          title="Import your first repository"
          description="Paste a public GitHub URL to catalog it. Analysis, stack detection, and health scoring run after import."
          action={
            <div className="w-full max-w-xl text-left">
              <ImportRepositoryForm />
            </div>
          }
        />
      ) : (
        <ImportRepositoryForm />
      )}

      {stats.status === "fulfilled" ? (
        <StatsCards stats={mapDashboardStatsToStatCards(stats.value)} />
      ) : (
        <Alert tone="error" title="Failed to load statistics">
          {toErrorMessage(stats.reason)}
          <RetryDashboardButton />
        </Alert>
      )}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Recently updated imports
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              Sorted by last metadata update from import. The list API does not include
              analysis status.
            </p>
          </div>
          <Link
            href="/repositories"
            className="text-sm font-medium text-accent hover:text-accent-hover"
          >
            View all
          </Link>
        </div>

        {repositories.status === "rejected" ? (
          <Alert tone="error" title="Failed to load recent imports">
            {toErrorMessage(repositories.reason)}
            <RetryDashboardButton />
          </Alert>
        ) : repositories.value.content.length > 0 ? (
          <RepositoryTable repositories={repositories.value.content} />
        ) : !isEmpty ? (
          <EmptyState
            title="No recent imports"
            description="Repositories exist in stats, but none were returned for this page."
          />
        ) : null}
      </section>
    </div>
  );
}

function PageHeader() {
  return (
    <header>
      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-accent">
        Catalog
      </p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
        Dashboard
      </h1>
      <p className="mt-1 text-sm text-muted">
        Import GitHub repositories, then analyze stacks, structure, and health.
      </p>
    </header>
  );
}
