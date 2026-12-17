"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { AiStatusResponse } from "@/lib/api/types";

const navItems = [
  { href: "/", label: "Dashboard", icon: DashboardIcon },
  { href: "/repositories", label: "Repositories", icon: RepositoriesIcon },
  { href: "/ai", label: "AI status", icon: AiIcon },
] as const;

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  aiStatus: AiStatusResponse | null;
}

export function Sidebar({ isOpen, onClose, aiStatus }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-background/80 backdrop-blur-sm transition-opacity lg:hidden",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-transform duration-200 lg:static lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Main navigation"
      >
        <div className="flex h-16 items-center gap-3 border-b border-border px-5">
          <div
            className="flex size-8 items-center justify-center rounded-lg bg-accent text-sm font-bold text-background"
            aria-hidden="true"
          >
            R
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-foreground">
              RepoLens
            </p>
            <p className="text-xs text-muted">Repository intelligence</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/"
                ? pathname === "/"
                : pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-accent-dim text-accent"
                    : "text-muted hover:bg-surface-raised hover:text-foreground"
                )}
              >
                <Icon className="size-4 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-4">
          <AiStatusPanel status={aiStatus} />
        </div>
      </aside>
    </>
  );
}

function AiStatusPanel({ status }: { status: AiStatusResponse | null }) {
  if (!status) {
    return (
      <div className="rounded-lg bg-background/50 px-3 py-2.5">
        <p className="text-xs font-medium text-muted">AI status</p>
        <p className="mt-0.5 text-xs text-muted/70">Could not load providers</p>
      </div>
    );
  }

  const label = status.aiAvailable ? "Available" : "Disabled";
  const tone = status.aiAvailable ? "text-accent" : "text-warning";

  return (
    <div className="rounded-lg bg-background/50 px-3 py-2.5">
      <p className="text-xs font-medium text-muted">AI providers</p>
      <p className={cn("mt-0.5 text-xs font-medium", tone)}>{label}</p>
      {status.providers.length > 0 && (
        <ul className="mt-2 space-y-1">
          {status.providers.map((provider) => (
            <li
              key={provider.type}
              className="flex items-center justify-between text-[11px] text-muted"
            >
              <span className="font-mono uppercase">{provider.type}</span>
              <span>{provider.status.toLowerCase()}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DashboardIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
  );
}

function RepositoriesIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" />
    </svg>
  );
}

function AiIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
    </svg>
  );
}
