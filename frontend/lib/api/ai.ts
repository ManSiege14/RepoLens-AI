import { cache } from "react";
import { apiFetch } from "./client";
import type {
  AiStatusResponse,
  AiSummaryResponse,
  GenerateAiSummaryRequest,
} from "./types";

export const getAiStatus = cache(async function getAiStatus(): Promise<AiStatusResponse> {
  return apiFetch<AiStatusResponse>("/api/ai/status");
});

export async function generateAiSummary(
  repositoryId: string
): Promise<AiSummaryResponse> {
  const body: GenerateAiSummaryRequest = { repositoryId };

  return apiFetch<AiSummaryResponse>("/api/ai/summary", {
    method: "POST",
    body: JSON.stringify(body),
  }, 60_000);
}
