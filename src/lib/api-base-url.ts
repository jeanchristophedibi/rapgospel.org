import { getMaintenanceMessage, isDebugModeEnabled, isServerErrorStatus } from "@/lib/debug-mode";

function stripTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

function buildFallbackHttpUrl(value: string) {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:" || !url.hostname.endsWith(".ddev.site")) {
      return null;
    }

    url.protocol = "http:";
    return stripTrailingSlash(url.toString());
  } catch {
    return null;
  }
}

export function getApiBaseUrl() {
  const configured = process.env.RAPGOSPEL_API_URL?.trim() || process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.trim();
  return configured ? stripTrailingSlash(configured) : null;
}

// Server only: the shared key is never inlined in the browser bundle.
function getListenerKey() {
  return process.env.RAPGOSPEL_API_KEY?.trim() || process.env.LISTENER_KEY?.trim() || null;
}

export function getApiBaseUrlCandidates() {
  const candidates = [
    process.env.RAPGOSPEL_API_URL?.trim(),
    process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.trim(),
  ].filter((value): value is string => Boolean(value))
    .map(stripTrailingSlash);

  const fallbackCandidates = candidates
    .map(buildFallbackHttpUrl)
    .filter((value): value is string => Boolean(value));

  return Array.from(new Set([...candidates, ...fallbackCandidates]));
}

function withListenerHeaders(headers?: HeadersInit) {
  const nextHeaders = new Headers(headers);
  const listenerKey = getListenerKey();

  if (!listenerKey) {
    return nextHeaders;
  }

  if (!nextHeaders.has("X-Listener-Key")) {
    nextHeaders.set("X-Listener-Key", listenerKey);
  }

  // Some local proxy stacks drop custom headers before Laravel sees them.
  // The backend middleware also accepts the shared key as a bearer token.
  if (!nextHeaders.has("Authorization")) {
    nextHeaders.set("Authorization", `Bearer ${listenerKey}`);
  }

  return nextHeaders;
}

export function getListenerErrorMessage(status: number, fallbackMessage?: string) {
  if (isServerErrorStatus(status) && !isDebugModeEnabled()) {
    return getMaintenanceMessage("fr");
  }

  if (status === 401) {
    return "Listener API unauthorized. Check the shared listener key sent in X-Listener-Key.";
  }

  if (status === 503) {
    return "Listener API unavailable. The backend LISTENER_KEY is not configured.";
  }

  return fallbackMessage ?? `Listener API request failed (${status}).`;
}

export function resolveListenerErrorMessage(
  status: number,
  payload: unknown,
  fallbackMessage?: string,
) {
  if (typeof payload === "object" && payload !== null) {
    const message = (payload as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return getListenerErrorMessage(status, fallbackMessage);
}

export async function listenerFetch(input: string | URL | globalThis.Request, init?: RequestInit) {
  if (typeof window !== "undefined") {
    // In the browser, API calls go through the same-origin proxy, which adds the key on the server.
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const base = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/$/, "") ?? "";
    if (base && url.startsWith(base)) return fetch(`/api/backend${url.slice(base.length)}`, { ...init, credentials: "same-origin" });
    return fetch(input, init);
  }
  return fetch(input, { ...init, headers: withListenerHeaders(init?.headers) });
}

export async function fetchApi(path: string, init?: RequestInit) {
  const bases = getApiBaseUrlCandidates();
  let lastError: Error | null = null;

  for (const base of bases) {
    try {
      return await listenerFetch(`${base}${path}`, init);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error("Unknown fetch error");
    }
  }

  throw lastError ?? new Error("No API base URL configured");
}
