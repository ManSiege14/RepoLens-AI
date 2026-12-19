import type { Metadata } from "next";
import Link from "next/link";
import { RepositoryDetailsClient } from "@/components/repositories/RepositoryDetailsClient";
import { Alert } from "@/components/ui/Alert";
import { ApiError, isApiConfigured } from "@/lib/api/client";
import { getRepositoryDetails } from "@/lib/api/repositories";
import type { RepositoryDetailsResponse } from "@/lib/api/types";

export const dynamic = "force-dynamic";
export const maxDuration = 180;

interface RepositoryDetailsPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: RepositoryDetailsPageProps): Promise<Metadata> {
  const { id } = await params;

  if (!isApiConfigured()) {
    return { title: "Repository" };
  }

  try {
    const repository = await getRepositoryDetails(id);
    return { title: repository.fullName };
  } catch {
    return { title: "Repository" };
  }
}

export default async function RepositoryDetailsPage({
  params,
}: RepositoryDetailsPageProps) {
  const { id } = await params;

  if (!isApiConfigured()) {
    return (
      <Alert tone="warning" title="Service unavailable">
        The service is not configured yet. Please check again later.
        </Alert>
    );
  }

  let repository: RepositoryDetailsResponse | null = null;
  let loadError: unknown = null;
  try {
    repository = await getRepositoryDetails(id);
  } catch (error) {
    loadError = error;
  }

  if (loadError || !repository) {
    const message =
      loadError instanceof ApiError
        ? loadError.message
        : "Unable to load this repository.";
    const notFound = loadError instanceof ApiError && loadError.status === 404;
    return (
      <div className="space-y-4">
        <Alert tone="error" title={notFound ? "Repository not found" : "Failed to load"}>
          {message}
        </Alert>
        <Link href="/repositories" className="text-sm text-accent hover:text-accent-hover">
          Back to repositories
        </Link>
      </div>
    );
  }

  return <RepositoryDetailsClient repository={repository} />;
}
