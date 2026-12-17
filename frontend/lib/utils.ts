export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

export function isValidGitHubUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase();
    const segments = parsed.pathname
      .replace(/\/+$/, "")
      .split("/")
      .filter(Boolean);

    if (parsed.protocol !== "https:" || host !== "github.com" || segments.length !== 2) {
      return false;
    }

    const [owner, repo] = segments;
    const name = repo.replace(/\.git$/i, "");
    return Boolean(owner && name);
  } catch {
    return false;
  }
}

export function buildPageHref(
  pathname: string,
  current: Record<string, string | string[] | undefined>,
  updates: Record<string, string | number | undefined | null>
): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(current)) {
    if (Array.isArray(value)) {
      if (value[0]) params.set(key, value[0]);
    } else if (value) {
      params.set(key, value);
    }
  }

  for (const [key, value] of Object.entries(updates)) {
    if (value === undefined || value === null || value === "") {
      params.delete(key);
    } else {
      params.set(key, String(value));
    }
  }

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function languageColor(language: string | null | undefined): string {
  if (!language) return "#64748b";
  const key = language.toLowerCase();
  const map: Record<string, string> = {
    java: "#b07219",
    javascript: "#f1e05a",
    typescript: "#3178c6",
    python: "#3572a5",
    go: "#00add8",
    rust: "#dea584",
    kotlin: "#a97bff",
    csharp: "#178600",
    php: "#4f5d95",
    ruby: "#701516",
    swift: "#f05138",
    html: "#e34c26",
    css: "#563d7c",
    shell: "#89e051",
    dockerfile: "#384d54",
  };
  return map[key] ?? "#64748b";
}
