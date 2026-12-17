import { apiFetch } from "./client";
import type {
  AnalyzeRepositoryRequest,
  RepositoryAnalysisResponse,
} from "./types";

export async function analyzeRepository(
  repositoryUrl: string
): Promise<RepositoryAnalysisResponse> {
  const body: AnalyzeRepositoryRequest = { repositoryUrl };

  return apiFetch<RepositoryAnalysisResponse>("/api/analysis", {
    method: "POST",
    body: JSON.stringify(body),
  }, 170_000);
}
