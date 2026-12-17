import type { StatCardData } from "@/lib/types";
import { Card } from "@/components/ui/Card";

interface StatsCardsProps {
  stats: StatCardData[];
}

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <section aria-labelledby="stats-heading">
      <h2 id="stats-heading" className="sr-only">
        Repository statistics
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-4 transition-colors hover:border-accent/25">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
              {stat.label}
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-muted">{stat.description}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
