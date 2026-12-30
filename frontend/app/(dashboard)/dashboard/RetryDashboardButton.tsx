"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/Button";

export function RetryDashboardButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="mt-3">
      <Button
        type="button"
        isLoading={isPending}
        onClick={() => startTransition(() => router.refresh())}
      >
        Try again
      </Button>
    </div>
  );
}
