"use server";

import { generateAiSummary } from "./ai";
import { analyzeRepository } from "./analysis";
import { toErrorMessage } from "./client";
import { getRepositoryDetails, importRepository } from "./repositories";
import type {
  AiSummaryResponse,
  RepositoryAnalysisResponse,
  RepositoryDetailsResponse,
  RepositoryResponse,
} from "./types";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

export async function importRepositoryAction(
  url: string
): Promise<ActionResult<RepositoryResponse>> {
  try {
    const data = await importRepository(url);
    return { ok: true, data };
  } catch (error) {
    return { ok: false, message: toErrorMessage(error) };
  }
}

export async function analyzeImportedRepositoryAction(
  htmlUrl: string,
  repositoryId: string
): Promise<
  ActionResult<{
    analysis: RepositoryAnalysisResponse;
    details: RepositoryDetailsResponse;
  }>
> {
  try {
    const analysis = await analyzeRepository(htmlUrl);
    const details = await getRepositoryDetails(repositoryId);
    return { ok: true, data: { analysis, details } };
  } catch (error) {
    return { ok: false, message: toErrorMessage(error) };
  }
}

export async function generateAiSummaryAction(
  repositoryId: string
): Promise<ActionResult<AiSummaryResponse>> {
  try {
    const data = await generateAiSummary(repositoryId);
    return { ok: true, data };
  } catch (error) {
    return { ok: false, message: toErrorMessage(error) };
  }
}
