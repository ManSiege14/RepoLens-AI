import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface AlertProps {
  tone?: "error" | "success" | "info" | "warning";
  title?: string;
  children: ReactNode;
  className?: string;
}

const tones = {
  error: "border-danger/30 bg-danger/8 text-red-200",
  success: "border-accent/30 bg-accent-dim text-accent",
  info: "border-info/30 bg-sky-500/8 text-sky-200",
  warning: "border-warning/30 bg-amber-500/8 text-amber-100",
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: AlertProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("rounded-lg border px-4 py-3 text-sm", tones[tone], className)}
    >
      {title && <p className="font-medium text-inherit">{title}</p>}
      <div className={cn(title && "mt-1", "text-sm opacity-90")}>{children}</div>
    </div>
  );
}
