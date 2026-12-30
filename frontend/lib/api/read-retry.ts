function wait(milliseconds: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const abort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, milliseconds);
    signal.addEventListener("abort", abort, { once: true });
  });
}

export async function fetchWithReadRetry(url: string, init: RequestInit, signal: AbortSignal): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const safeToRetry = method === "GET" || method === "HEAD";
  let response: Response;
  try {
    response = await fetch(url, { ...init, signal });
  } catch (error) {
    if (!safeToRetry || signal.aborted) throw error;
    await wait(1000, signal);
    return fetch(url, { ...init, signal });
  }

  if (!safeToRetry || ![429, 502, 503, 504].includes(response.status)) return response;
  const retryAfter = response.headers.get("retry-after");
  let delay = 1000;
  if (retryAfter !== null) {
    const seconds = Number(retryAfter);
    delay = Number.isFinite(seconds)
      ? Math.max(0, seconds * 1000)
      : Math.max(0, Date.parse(retryAfter) - Date.now());
    // Leave longer waits to the visitor instead of tying up a server function.
    if (!Number.isFinite(delay) || delay > 10_000) return response;
  }
  await response.body?.cancel();
  await wait(delay, signal);
  return fetch(url, { ...init, signal });
}
