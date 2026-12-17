"use client";

import { cn } from "@/lib/utils";

const sections = [
  { id: "overview", label: "Overview" },
  { id: "languages", label: "Languages" },
  { id: "frameworks", label: "Frameworks" },
  { id: "build-tools", label: "Build tools" },
  { id: "infrastructure", label: "Infrastructure" },
  { id: "structure", label: "Structure" },
  { id: "architecture", label: "Architecture" },
  { id: "health", label: "Health" },
  { id: "ai-summary", label: "AI summary" },
  { id: "analysis", label: "Latest analysis" },
] as const;

export function RepositorySectionNav() {
  return (
    <nav
      aria-label="Repository sections"
      className="sticky top-0 z-20 -mx-4 overflow-x-auto border-b border-border bg-background/90 px-4 py-2 backdrop-blur-md sm:-mx-0 sm:px-0"
    >
      <ul className="flex min-w-max gap-1">
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className={cn(
                "inline-flex rounded-md px-3 py-1.5 text-xs font-medium text-muted transition-colors",
                "hover:bg-surface-raised hover:text-foreground"
              )}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
