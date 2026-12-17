import { cache } from "react";
import { apiFetch } from "./client";
import type {
  ImportRepositoryRequest,
  ListRepositoriesParams,
  PagedResponse,
  RepositoryDetailsResponse,
  RepositoryResponse,
  RepositorySummaryResponse,
} from "./types";

export async function importRepository(
  url: string
): Promise<RepositoryResponse> {
  const body: ImportRepositoryRequest = { url };

  return apiFetch<RepositoryResponse>("/api/repositories/import", {
    method: "POST",
    body: JSON.stringify(body),
  }, 20_000);
}

export async function listRepositories(
  params: ListRepositoriesParams = {}
): Promise<PagedResponse<RepositorySummaryResponse>> {
  const searchParams = new URLSearchParams();

  if (params.query) searchParams.set("query", params.query);
  if (params.owner) searchParams.set("owner", params.owner);
  if (params.language) searchParams.set("language", params.language);
  if (params.visibility) searchParams.set("visibility", params.visibility);
  if (params.page !== undefined) searchParams.set("page", String(params.page));
  if (params.size !== undefined) searchParams.set("size", String(params.size));
  if (params.sort) searchParams.set("sort", params.sort);

  const query = searchParams.toString();
  const path = query ? `/api/repositories?${query}` : "/api/repositories";

  return apiFetch<PagedResponse<RepositorySummaryResponse>>(path);
}

export const getRepositoryDetails = cache(async function getRepositoryDetails(
  id: string
): Promise<RepositoryDetailsResponse> {
  return apiFetch<RepositoryDetailsResponse>(`/api/repositories/${id}`);
});
