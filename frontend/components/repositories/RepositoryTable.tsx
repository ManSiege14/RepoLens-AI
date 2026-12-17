import Link from "next/link";
import type { RepositorySummaryResponse } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";
import { languageColor } from "@/lib/utils";

interface RepositoryTableProps {
  repositories: RepositorySummaryResponse[];
}

export function RepositoryTable({ repositories }: RepositoryTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-border bg-surface text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-4 py-3 font-medium">Repository</th>
            <th className="px-4 py-3 font-medium">Language</th>
            <th className="px-4 py-3 font-medium">Stars</th>
            <th className="px-4 py-3 font-medium">Forks</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {repositories.map((repo) => (
            <tr key={repo.id} className="bg-background/40 transition-colors hover:bg-surface">
              <td className="px-4 py-3">
                <Link
                  href={`/repositories/${repo.id}`}
                  className="font-mono text-sm text-foreground hover:text-accent"
                >
                  {repo.owner}/{repo.name}
                </Link>
              </td>
              <td className="px-4 py-3 text-muted">
                <span className="inline-flex items-center gap-2">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: languageColor(repo.primaryLanguage) }}
                    aria-hidden="true"
                  />
                  {repo.primaryLanguage ?? "—"}
                </span>
              </td>
              <td className="px-4 py-3 font-mono text-muted tabular-nums">
                {formatNumber(repo.stars)}
              </td>
              <td className="px-4 py-3 font-mono text-muted tabular-nums">
                {formatNumber(repo.forks)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
