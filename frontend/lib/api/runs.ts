"use server";

import { apiFetch, toErrorMessage } from "./client";

export interface Run {
  id: string;
  status: "QUEUED" | "RUNNING" | "FAILED" | "COMPLETED";
  created_at: string;
  commit_sha: string | null;
  available: boolean;
  failure_message: string | null;
}

export async function history(id: string) {
  try {
    const runs = await apiFetch<Run[]>(`/api/repositories/${encodeURIComponent(id)}/runs`);
    return { ok: true as const, runs };
  } catch (error) {
    return { ok: false as const, message: toErrorMessage(error) };
  }
}

export async function enqueue(id: string) {
  try {
    await apiFetch(`/api/repositories/${encodeURIComponent(id)}/runs`, { method: "POST" });
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, message: toErrorMessage(error) };
  }
}
