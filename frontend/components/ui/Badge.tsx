import { cn } from "@/lib/utils";
import type { TechnologyCategory } from "@/lib/types";

interface BadgeProps {
  children: string;
  className?: string;
}

export function Badge({ children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md bg-surface-raised px-2 py-0.5 text-xs font-medium text-foreground/80 ring-1 ring-inset ring-border",
        className
      )}
    >
      {children}
    </span>
  );
}

const categoryStyles: Record<TechnologyCategory, string> = {
  language: "bg-sky-500/10 text-sky-300 ring-sky-500/20",
  framework: "bg-violet-500/10 text-violet-300 ring-violet-500/20",
  infrastructure: "bg-orange-500/10 text-orange-300 ring-orange-500/20",
  "build-tool": "bg-slate-500/10 text-slate-300 ring-slate-500/20",
};

interface TechBadgeProps {
  name: string;
  category?: TechnologyCategory;
  className?: string;
}

export function TechBadge({ name, category, className }: TechBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        category
          ? categoryStyles[category]
          : "bg-surface-raised text-foreground/80 ring-border",
        className
      )}
    >
      {name}
    </span>
  );
}

export function PresenceBadge({ analyzed }: { analyzed: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        analyzed
          ? "bg-accent-dim text-accent ring-accent/20"
          : "bg-surface-raised text-muted ring-border"
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          analyzed ? "bg-accent" : "bg-muted"
        )}
        aria-hidden="true"
      />
      {analyzed ? "Analyzed" : "Not analyzed"}
    </span>
  );
}
