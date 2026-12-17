import { cache } from "react";
import { apiFetch } from "./client";
import type { DashboardStatsResponse } from "./types";

export const getDashboardStats = cache(async function getDashboardStats(): Promise<DashboardStatsResponse> {
  return apiFetch<DashboardStatsResponse>("/api/dashboard/stats");
});
