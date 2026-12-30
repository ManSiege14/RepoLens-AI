import type { ErrorResponse } from "./types";
import { fetchWithReadRetry } from "./read-retry";

export class ApiError extends Error {
  readonly status: number;
  readonly path?: string;

  constructor(status: number, message: string, path?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.path = path;
  }
}

export function getApiBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

  if (!baseUrl) {
    throw new ApiError(
      0,
      "Backend API URL is not configured. Set NEXT_PUBLIC_API_BASE_URL."
    );
  }

  return baseUrl.replace(/\/$/, "");
}

export function isApiConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_API_BASE_URL?.trim());
}

async function parseErrorResponse(response: Response): Promise<string> {
  const fallback = `The RepoLens API returned HTTP ${response.status}.`;
  try {
    const errorBody = (await response.json()) as ErrorResponse;
    return errorBody?.message || errorBody?.error || fallback;
  } catch {
    return fallback;
  }
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
  timeoutMs?: number
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  // A Render free web service can take about a minute to wake up.
  const isRender = new URL(baseUrl).hostname.endsWith(".onrender.com");
  timeoutMs ??= isRender ? 90_000 : 5_000;
  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;

  let response: Response;
  const deadline = AbortSignal.timeout(timeoutMs);
  const signal = init?.signal ? AbortSignal.any([init.signal, deadline]) : deadline;

  try {
    response = await fetchWithReadRetry(url, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
      cache: "no-store",
    }, signal);
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    throw new ApiError(
      0,
      timedOut
        ? `The RepoLens API did not respond within ${Math.ceil(timeoutMs / 1_000)} seconds. Try again when the backend is available.`
        : "Unable to reach the RepoLens API. Check that the backend is running and NEXT_PUBLIC_API_BASE_URL is correct.",
      path
    );
  }

  if (!response.ok) {
    if (typeof window === "undefined") {
      // Log only the origin and route. Credentials and response bodies stay out of logs.
      console.error("RepoLens upstream request failed", {
        origin: new URL(baseUrl).origin,
        path: new URL(url).pathname,
        status: response.status,
        retryAfter: response.headers.get("retry-after"),
        upstreamServer: response.headers.get("server"),
        renderRequestId: response.headers.get("rndr-id"),
      });
    }
    const message = await parseErrorResponse(response);
    throw new ApiError(response.status, message, path);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function toErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred.";
}
