import type { Metadata } from "next";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { ApiError, isApiConfigured } from "@/lib/api/client";
import { getAiStatus } from "@/lib/api/ai";
import type { AiStatusResponse } from "@/lib/api/types";

export const metadata: Metadata = {
  title: "AI status",
};

export const dynamic = "force-dynamic";

export default async function AiStatusPage() {
  if (!isApiConfigured()) {
    return (
      <div className="space-y-6">
        <Header />
        <Alert tone="warning" title="API not configured">
          Set NEXT_PUBLIC_API_BASE_URL to load AI provider status.
        </Alert>
      </div>
    );
  }

  let status: AiStatusResponse | null = null;
  let statusError: unknown = null;
  try {
    status = await getAiStatus();
  } catch (error) {
    statusError = error;
  }

  if (statusError || status === null) {
    const message =
      statusError instanceof ApiError
        ? statusError.message
        : "Unable to load AI status from the backend.";

    return (
      <div className="space-y-6">
        <Header />
        <Alert tone="error" title="Failed to load AI status">
          {message}
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Header />
      <Card>
        <CardHeader>
          <CardTitle>Provider availability</CardTitle>
          <CardDescription>
            From GET /api/ai/status. Summaries are generated on a repository page
            via POST /api/ai/summary after snapshot analysis exists.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm">
            Overall:{" "}
            <span className={status.aiAvailable ? "text-accent" : "text-warning"}>
              {status.aiAvailable ? "available" : "unavailable"}
            </span>
          </p>
          {status.providers.length === 0 ? (
            <p className="text-sm text-muted">No providers were registered.</p>
          ) : (
            <ul className="space-y-2">
              {status.providers.map((provider) => (
                <li
                  key={provider.type}
                  className="flex items-center justify-between rounded-lg border border-border bg-background/40 px-3 py-2"
                >
                  <span className="font-mono text-sm uppercase">{provider.type}</span>
                  <Badge>{provider.status}</Badge>
                </li>
              ))}
            </ul>
          )}
          {!status.aiAvailable && (
            <Alert tone="warning">
              Enable a provider on the backend (for example GEMINI_ENABLED and
              GEMINI_API_KEY). The UI does not fabricate summaries.
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Header() {
  return (
    <header>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">AI status</h1>
      <p className="mt-1 text-sm text-muted">
        Live provider state from the RepoLens API. Summaries are not cached in the UI.
      </p>
    </header>
  );
}
