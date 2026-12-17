import type {
  ArchitectureAnalysisJson,
  ArchitectureEvidence,
  HealthAnalysisJson,
  HealthFinding,
} from "@/lib/api/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

export function parseJsonObject(raw: string | null | undefined): unknown {
  if (!raw || !raw.trim()) return null;

  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export function parseArchitectureData(
  raw: string | null | undefined
): ArchitectureAnalysisJson | null {
  const parsed = parseJsonObject(raw);
  if (!isRecord(parsed)) return null;

  const evidenceRaw = parsed.evidence;
  const evidence: ArchitectureEvidence[] = Array.isArray(evidenceRaw)
    ? evidenceRaw.flatMap((item) => {
        if (!isRecord(item)) return [];
        const signal = asString(item.signal);
        const explanation = asString(item.explanation);
        if (!signal && !explanation) return [];
        return [
          {
            signal: signal ?? "Signal",
            explanation: explanation ?? "",
          },
        ];
      })
    : [];

  return {
    primaryArchitecture:
      asString(parsed.primaryArchitecture) ?? asString(parsed.primary_architecture),
    detectedArchitectures: asStringArray(
      parsed.detectedArchitectures ?? parsed.detected_architectures
    ),
    evidence,
  };
}

export function parseHealthData(
  raw: string | null | undefined
): HealthAnalysisJson | null {
  const parsed = parseJsonObject(raw);
  if (!isRecord(parsed)) return null;

  const findingsRaw = parsed.findings;
  const findings: HealthFinding[] = Array.isArray(findingsRaw)
    ? findingsRaw.flatMap((item) => {
        if (!isRecord(item)) return [];
        const message = asString(item.message);
        const category = asString(item.category);
        const points = asNumber(item.points);
        if (!message && !category) return [];
        return [
          {
            category: category ?? "general",
            points: points ?? 0,
            message: message ?? "",
          },
        ];
      })
    : [];

  return {
    score: asNumber(parsed.score) ?? 0,
    grade: asString(parsed.grade),
    findings,
  };
}
