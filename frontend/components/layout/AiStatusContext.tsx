"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { AiStatusResponse } from "@/lib/api/types";

const AiStatusContext = createContext<AiStatusResponse | null>(null);

export function AiStatusProvider({
  value,
  children,
}: {
  value: AiStatusResponse | null;
  children: ReactNode;
}) {
  return <AiStatusContext.Provider value={value}>{children}</AiStatusContext.Provider>;
}

export function useAiStatus(): AiStatusResponse | null {
  return useContext(AiStatusContext);
}
