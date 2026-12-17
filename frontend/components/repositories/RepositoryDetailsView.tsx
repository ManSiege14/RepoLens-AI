import Link from "next/link";
import type { ReactNode } from "react";
import { AnalyzeRepositoryButton } from "@/components/repositories/AnalyzeRepositoryButton";
import { RepositorySectionNav } from "@/components/repositories/RepositorySectionNav";
import { AiSummaryPanel } from "@/components/ai/AiSummaryPanel";
import { Alert } from "@/components/ui/Alert";
import { Badge, PresenceBadge } from "@/components/ui/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { TagList } from "@/components/ui/TagList";
import type { AiStatusResponse, RepositoryDetailsResponse } from "@/lib/api/types";
import { formatDateTime, formatEnumLabel, formatNumber, uniqueSorted } from "@/lib/format";
import { parseArchitectureData, parseHealthData } from "@/lib/snapshot";

interface RepositoryDetailsViewProps {
  repository: RepositoryDetailsResponse;
  aiStatus: AiStatusResponse | null;
}

export function RepositoryDetailsView({
  repository,
  aiStatus,
}: RepositoryDetailsViewProps) {
  const analysis = repository.analysis;
  const snapshot = repository.snapshotAnalysis;
  const architecture = parseArchitectureData(snapshot?.architectureData);
  const health = parseHealthData(snapshot?.healthData);
  const analyzed = Boolean(analysis || snapshot);
  const healthScore = health?.score ?? snapshot?.healthScore ?? 0;

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <p className="text-xs text-muted">
          <Link href="/repositories" className="hover:text-foreground">
            Repositories
          </Link>
          <span className="mx-2">/</span>
          <span className="text-foreground/70">{repository.fullName}</span>
        </p>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="font-mono text-2xl font-semibold tracking-tight text-foreground">
              {repository.fullName}
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-muted">
              {repository.description || "No description provided by GitHub."}
            </p>
          </div>
          <PresenceBadge analyzed={analyzed} />
        </div>
        <div className="flex flex-wrap gap-2">
          {repository.visibility && <Badge>{formatEnumLabel(repository.visibility)}</Badge>}
          {repository.primaryLanguage && <Badge>{repository.primaryLanguage}</Badge>}
          {repository.defaultBranch && <Badge>{repository.defaultBranch}</Badge>}
        </div>
      </header>

      <AnalyzeRepositoryButton
        repositoryId={repository.id}
        htmlUrl={repository.htmlUrl}
        hasExistingAnalysis={analyzed}
      />

      <RepositorySectionNav />

      <section id="overview" className="grid scroll-mt-16 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Overview</CardTitle>
            <CardDescription>GitHub metadata stored at import time</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Meta label="Owner" value={repository.owner} />
              <Meta label="Name" value={repository.name} />
              <Meta label="Stars" value={formatNumber(repository.stars)} />
              <Meta label="Forks" value={formatNumber(repository.forks)} />
              <Meta label="Language" value={repository.primaryLanguage ?? "—"} />
              <Meta
                label="GitHub"
                value={
                  <a
                    href={repository.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent hover:text-accent-hover"
                  >
                    Open repository
                  </a>
                }
              />
            </dl>
          </CardContent>
        </Card>

        <Card id="analysis">
          <CardHeader>
            <CardTitle>Latest analysis</CardTitle>
            <CardDescription>
              The backend stores one stack analysis and one snapshot per repository.
              There is no analysis history list.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted">
            <p>
              Stack analysis:{" "}
              <span className="text-foreground">
                {analysis
                  ? `completed ${formatDateTime(analysis.analyzedAt)}`
                  : "not run"}
              </span>
            </p>
            <p>
              Snapshot analysis:{" "}
              <span className="text-foreground">
                {snapshot
                  ? `completed ${formatDateTime(snapshot.analyzedAt)}`
                  : "not run"}
              </span>
            </p>
            {!analyzed && (
              <Alert tone="info">
                Import succeeded. Run analysis to detect languages, frameworks, and
                repository structure.
              </Alert>
            )}
          </CardContent>
        </Card>
      </section>

      <Section
        id="languages"
        title="Languages"
        description="Detected from the cloned repository"
      >
        <TagList
          values={uniqueSorted(analysis?.languages ?? snapshot?.languages)}
          category="language"
          empty="No languages detected. Run analysis to populate this section."
        />
      </Section>

      <Section id="frameworks" title="Frameworks" description="From stack analysis">
        <TagList
          values={uniqueSorted(analysis?.frameworks)}
          category="framework"
          empty="No frameworks detected. Frameworks come from stack analysis, not snapshot analysis."
        />
      </Section>

      <Section
        id="build-tools"
        title="Build tools"
        description="From stack and snapshot analysis"
      >
        <TagList
          values={uniqueSorted([
            ...uniqueSorted(analysis?.buildTools),
            ...uniqueSorted(snapshot?.buildTools),
          ])}
          category="build-tool"
          empty="No build tools detected."
        />
      </Section>

      <Section
        id="infrastructure"
        title="Infrastructure"
        description="From stack analysis"
      >
        <TagList
          values={uniqueSorted(analysis?.infrastructure)}
          category="infrastructure"
          empty="No infrastructure detected."
        />
      </Section>

      <Section
        id="structure"
        title="Repository structure"
        description="File and documentation counts from snapshot analysis"
      >
        {snapshot ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Metric label="Files" value={snapshot.totalFiles} />
            <Metric label="Directories" value={snapshot.totalDirectories} />
            <Metric label="Source" value={snapshot.sourceFiles} />
            <Metric label="Docs" value={snapshot.documentationFiles} />
            <Metric label="Config" value={snapshot.configurationFiles} />
          </div>
        ) : (
          <p className="text-sm text-muted">Structure metrics are available after analysis.</p>
        )}
        {snapshot && (
          <ul className="mt-4 flex flex-wrap gap-2" role="list">
            <Flag label="README" present={snapshot.readmePresent} />
            <Flag label="Docker" present={snapshot.dockerPresent} />
            <Flag label="GitHub Actions" present={snapshot.githubActionsPresent} />
            <Flag label="License" present={snapshot.licensePresent} />
          </ul>
        )}
      </Section>

      <Section
        id="architecture"
        title="Architecture"
        description="Signals from snapshot analysis. JSON is parsed when the backend provides it."
      >
        {snapshot ? (
          <div className="space-y-4">
            <p className="text-sm text-foreground/90">
              Primary:{" "}
              <span className="font-medium">
                {formatEnumLabel(
                  architecture?.primaryArchitecture ?? snapshot.primaryArchitecture
                )}
              </span>
            </p>
            {architecture?.detectedArchitectures.length ? (
              <TagList values={architecture.detectedArchitectures} />
            ) : null}
            {architecture?.evidence.length ? (
              <ul className="space-y-2">
                {architecture.evidence.map((item) => (
                  <li
                    key={`${item.signal}-${item.explanation}`}
                    className="rounded-lg border border-border bg-background/40 px-3 py-2"
                  >
                    <p className="text-xs font-medium text-foreground/80">{item.signal}</p>
                    {item.explanation && (
                      <p className="mt-1 text-sm text-muted">{item.explanation}</p>
                    )}
                  </li>
                ))}
              </ul>
            ) : snapshot.architectureData && !architecture ? (
              <Alert tone="warning">
                Architecture details were returned but could not be parsed.
              </Alert>
            ) : (
              <p className="text-sm text-muted">No architecture evidence.</p>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted">Architecture insights appear after snapshot analysis.</p>
        )}
      </Section>

      <Section
        id="health"
        title="Health"
        description="Heuristic score from snapshot analysis"
      >
        {snapshot ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-6">
              <HealthRing score={healthScore} />
              <p className="text-sm text-muted">
                Grade {formatEnumLabel(health?.grade ?? snapshot.healthGrade)}
              </p>
            </div>
            {health?.findings.length ? (
              <ul className="space-y-2">
                {health.findings.map((finding) => (
                  <li
                    key={`${finding.category}-${finding.message}`}
                    className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background/40 px-3 py-2 text-sm"
                  >
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted">
                        {finding.category}
                      </p>
                      <p className="text-foreground/90">{finding.message}</p>
                    </div>
                    <span className="font-mono text-xs text-muted tabular-nums">
                      {finding.points}
                    </span>
                  </li>
                ))}
              </ul>
            ) : snapshot.healthData && !health ? (
              <Alert tone="warning">Health details were returned but could not be parsed.</Alert>
            ) : (
              <p className="text-sm text-muted">No health findings.</p>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted">Health scoring appears after snapshot analysis.</p>
        )}
      </Section>

      <Section
        id="ai-summary"
        title="AI summary"
        description="Generated from snapshot facts. Not shown unless the backend returns a summary."
      >
        <AiSummaryPanel
          repositoryId={repository.id}
          hasSnapshot={Boolean(snapshot)}
          aiStatus={aiStatus}
        />
      </Section>
    </div>
  );
}

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card as="section" id={id} className="scroll-mt-16">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function Meta({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 text-foreground/90">{value}</dd>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-background/40 px-3 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-mono text-lg text-foreground tabular-nums">{value}</p>
    </div>
  );
}

function Flag({ label, present }: { label: string; present: boolean }) {
  return (
    <li
      className={
        present
          ? "rounded-md bg-accent-dim px-2 py-1 text-xs text-accent"
          : "rounded-md bg-surface-raised px-2 py-1 text-xs text-muted"
      }
    >
      {label}: {present ? "yes" : "no"}
    </li>
  );
}

function HealthRing({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative size-20" aria-label={`Health score ${clamped}`}>
      <svg viewBox="0 0 72 72" className="-rotate-90">
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-border"
          strokeWidth="6"
        />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-accent"
          strokeWidth="6"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-lg font-semibold tabular-nums">
        {clamped}
      </span>
    </div>
  );
}
