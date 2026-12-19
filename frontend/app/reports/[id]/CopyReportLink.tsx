"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function CopyReportLink() {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMessage("Link copied.");
    } catch {
      setMessage("Copy the address from your browser to share this report.");
    }
  }

  return <div className="flex items-center gap-3">
    <Button onClick={copy}>Copy report link</Button>
    <span className="text-sm text-muted" role="status">{message}</span>
  </div>;
}
