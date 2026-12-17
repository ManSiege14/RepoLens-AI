export function formatEnumLabel(value: string | null | undefined): string {
  if (!value) return "—";

  return value
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

export function formatNumber(value: number | null | undefined): string {
  if (value == null) return "—";
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return value.toString();
}

export function formatDateTime(isoDate: string | null | undefined): string {
  if (!isoDate) return "—";

  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function asStringList(values: unknown): string[] {
  if (Array.isArray(values)) {
    return values.filter((item): item is string => typeof item === "string");
  }

  if (values && typeof values === "object") {
    return Object.values(values).filter(
      (item): item is string => typeof item === "string"
    );
  }

  return [];
}

export function uniqueSorted(values: unknown): string[] {
  return [...new Set(asStringList(values))].sort((a, b) => a.localeCompare(b));
}
