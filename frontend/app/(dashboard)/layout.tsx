import { DashboardShell } from "@/components/layout/DashboardShell";
import { getAiStatus } from "@/lib/api/ai";
import { isApiConfigured } from "@/lib/api/client";
import type { ReactNode } from "react";

export const maxDuration = 180;

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  let aiStatus = null;

  if (isApiConfigured()) {
    try {
      aiStatus = await getAiStatus();
    } catch {
      aiStatus = null;
    }
  }

  return <DashboardShell aiStatus={aiStatus}>{children}</DashboardShell>;
}
