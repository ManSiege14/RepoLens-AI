import { DashboardShell } from "@/components/layout/DashboardShell";
import { getAiStatus } from "@/lib/api/ai";
import { isApiConfigured } from "@/lib/api/client";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { LiveServiceLoading } from "@/components/layout/LiveServiceLoading";

export const maxDuration = 180;

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return <Suspense fallback={<LiveServiceLoading />}><ConnectedDashboard>{children}</ConnectedDashboard></Suspense>;
}

async function ConnectedDashboard({ children }: DashboardLayoutProps) {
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
