export type AnalysisPresence = "analyzed" | "not_analyzed";

export type TechnologyCategory =
  | "language"
  | "framework"
  | "infrastructure"
  | "build-tool";

export interface StatCardData {
  label: string;
  value: string | number;
  description: string;
}
