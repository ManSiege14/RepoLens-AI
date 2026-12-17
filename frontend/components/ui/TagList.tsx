import { formatEnumLabel } from "@/lib/format";
import { TechBadge } from "@/components/ui/Badge";
import type { TechnologyCategory } from "@/lib/types";

interface TagListProps {
  values: string[];
  category?: TechnologyCategory;
  empty?: string;
}

export function TagList({
  values,
  category,
  empty = "None detected",
}: TagListProps) {
  if (values.length === 0) {
    return <p className="text-sm text-muted">{empty}</p>;
  }

  return (
    <ul className="flex flex-wrap gap-1.5" role="list">
      {values.map((value) => (
        <li key={value}>
          <TechBadge name={formatEnumLabel(value)} category={category} />
        </li>
      ))}
    </ul>
  );
}
