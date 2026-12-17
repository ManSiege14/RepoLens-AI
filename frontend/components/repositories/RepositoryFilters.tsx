import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface RepositoryFiltersProps {
  query?: string;
  owner?: string;
  language?: string;
  visibility?: string;
}

export function RepositoryFilters({
  query = "",
  owner = "",
  language = "",
  visibility = "",
}: RepositoryFiltersProps) {
  const hasFilters = Boolean(query || owner || language || visibility);

  return (
    <form
      method="get"
      action="/repositories"
      className="grid gap-3 rounded-xl border border-border bg-surface/60 p-4 sm:grid-cols-2 lg:grid-cols-6"
    >
      <Input
        name="query"
        label="Search"
        placeholder="Name or owner"
        defaultValue={query}
      />
      <Input name="owner" label="Owner" placeholder="octocat" defaultValue={owner} />
      <Input
        name="language"
        label="Language"
        placeholder="Java"
        defaultValue={language}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="visibility" className="text-sm font-medium text-foreground/90">
          Visibility
        </label>
        <select
          id="visibility"
          name="visibility"
          defaultValue={visibility}
          className="h-10 rounded-lg border border-border bg-background/70 px-3 text-sm text-foreground"
        >
          <option value="">Any</option>
          <option value="public">Public</option>
          <option value="private">Private</option>
          <option value="internal">Internal</option>
        </select>
      </div>
      <div className="flex items-end gap-2 lg:col-span-2">
        <Button type="submit" className="w-full">
          Apply
        </Button>
        {hasFilters && (
          <Link
            href="/repositories"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-border px-4 text-sm text-muted hover:text-foreground"
          >
            Clear
          </Link>
        )}
      </div>
    </form>
  );
}
