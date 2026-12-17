import { TableSkeleton } from "@/components/ui/LoadingSkeleton";

export default function RepositoriesLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading repositories">
      <div className="space-y-2">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-zinc-800/70" />
        <div className="h-4 w-72 animate-pulse rounded-lg bg-zinc-800/70" />
      </div>
      <TableSkeleton />
    </div>
  );
}
