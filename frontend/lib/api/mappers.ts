import type { StatCardData } from "@/lib/types";
import { formatEnumLabel } from "@/lib/format";
import type { DashboardStatsResponse } from "./types";

export function mapDashboardStatsToStatCards(
  stats: DashboardStatsResponse
): StatCardData[] {
  return [
    {
      label: "Repositories",
      value: stats.repositoryCount,
      description: "Imported from GitHub",
    },
    {
      label: "Analyses",
      value: stats.analysisCount,
      description: "Completed stack analyses",
    },
    {
      label: "Languages",
      value: stats.languagesDetected,
      description: "Distinct languages detected",
    },
    {
      label: "Frameworks",
      value: stats.frameworksDetected,
      description: "Distinct frameworks detected",
    },
    {
      label: "Build tools",
      value: stats.buildToolsDetected,
      description: "Distinct build tools detected",
    },
    {
      label: "Infrastructure",
      value: stats.infrastructureDetected,
      description: "Distinct infrastructure detected",
    },
    {
      label: "Top language",
      value:
        stats.mostUsedLanguage && stats.mostUsedLanguage !== "None"
          ? formatEnumLabel(stats.mostUsedLanguage)
          : "—",
      description: "Most frequently detected",
    },
  ];
}
