"use client";
const sections = [
  {id: "overview", label: "Overview"},
  {id: "stack", label: "Tech stack"},
  {id: "structure", label: "Structure"},
  {id: "health", label: "Health"},
  {id: "ai-summary", label: "AI summary"},
];
export function RepositorySectionNav({selected, onSelect}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  return <nav aria-label="Repository sections" className="overflow-x-auto border-b border-border">
    <ul className="flex min-w-max gap-5">
      {sections.map(section => <li key={section.id}>
        <button type="button" aria-current={selected === section.id ? "page" : undefined}
          onClick={() => onSelect(section.id)}
          className={"border-b-2 px-1 py-3 text-sm font-medium transition-colors " +
            (selected === section.id ? "border-accent text-accent" : "border-transparent text-muted hover:text-foreground")}>
          {section.label}
        </button>
      </li>)}
    </ul>
  </nav>;
}
