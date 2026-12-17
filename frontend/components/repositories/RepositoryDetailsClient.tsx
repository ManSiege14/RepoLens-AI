"use client";

import { RepositoryDetailsView } from "@/components/repositories/RepositoryDetailsView";
import { useAiStatus } from "@/components/layout/AiStatusContext";
import type { RepositoryDetailsResponse } from "@/lib/api/types";

export function RepositoryDetailsClient({
  repository,
}: {
  repository: RepositoryDetailsResponse;
}) {
  const aiStatus = useAiStatus();
  return <RepositoryDetailsView repository={repository} aiStatus={aiStatus} />;
}
