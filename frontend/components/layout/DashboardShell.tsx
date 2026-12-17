"use client";

import { useState, type ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { AiStatusProvider } from "./AiStatusContext";
import { cn } from "@/lib/utils";
import type { AiStatusResponse } from "@/lib/api/types";

interface DashboardShellProps {
  children: ReactNode;
  aiStatus: AiStatusResponse | null;
}

export function DashboardShell({ children, aiStatus }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <AiStatusProvider value={aiStatus}>
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        aiStatus={aiStatus}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-border bg-background/90 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-lg text-muted",
              "hover:bg-surface-raised hover:text-foreground"
            )}
            aria-label="Open navigation menu"
            aria-expanded={sidebarOpen}
          >
            <MenuIcon className="size-5" />
          </button>
          <div className="flex items-center gap-2">
            <div
              className="flex size-7 items-center justify-center rounded-md bg-accent text-xs font-bold text-background"
              aria-hidden="true"
            >
              R
            </div>
            <span className="text-sm font-semibold">RepoLens</span>
          </div>
        </header>

        <main className="relative flex-1 overflow-auto">
          <div className="app-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
    </AiStatusProvider>
  );
}

function MenuIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
      />
    </svg>
  );
}
