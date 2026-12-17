import Link from "next/link";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  hrefForPage: (page: number) => string;
}

export function Pagination({ page, totalPages, hrefForPage }: PaginationProps) {
  if (totalPages <= 1) return null;

  const previous = Math.max(0, page - 1);
  const next = Math.min(totalPages - 1, page + 1);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"
    >
      <p className="text-xs text-muted">
        Page {page + 1} of {totalPages}
      </p>
      <div className="flex gap-2">
        <Link
          href={hrefForPage(previous)}
          aria-disabled={page === 0}
          className={cn(
            "rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground/80 transition-colors",
            page === 0
              ? "pointer-events-none opacity-40"
              : "hover:border-accent/40 hover:text-foreground"
          )}
        >
          Previous
        </Link>
        <Link
          href={hrefForPage(next)}
          aria-disabled={page >= totalPages - 1}
          className={cn(
            "rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground/80 transition-colors",
            page >= totalPages - 1
              ? "pointer-events-none opacity-40"
              : "hover:border-accent/40 hover:text-foreground"
          )}
        >
          Next
        </Link>
      </div>
    </nav>
  );
}
