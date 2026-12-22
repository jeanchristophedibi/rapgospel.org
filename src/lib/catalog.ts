import { cache } from "react";
import { fetchApi } from "@/lib/api-base-url";

export type Json = Record<string, unknown>;

/**
 * One public catalogue read for server rendering. The answer is the same for every visitor, so it is
 * shared and refreshed every minute (lists; one item is read fresh, see below); `cache` makes the metadata and the page of one request share it.
 * Never use it for anything tied to a visitor: no session is sent.
 * status 0 = the API could not be reached (the page then falls back to loading in the browser).
 */
export const getPublicJson = cache(async (path: string): Promise<{ status: number; data: Json | null }> => {
  // One artist, title or release is read fresh: a kept copy is only ever replaced by a good answer, so a page the team
  // hides (404) would stay online. Lists keep their minute: a hidden item there only lasts until the next refresh.
  const single = !path.includes("?") && path.split("/").length > 2;
  try {
    const response = await fetchApi(path, { headers: { Accept: "application/json" }, ...(single ? { cache: "no-store" as const } : { next: { revalidate: 60 } }) });
    return { status: response.status, data: response.ok ? ((await response.json()) as Json) : null };
  } catch {
    return { status: 0, data: null };
  }
});

export const listOf = (data: Json | null): unknown[] => (Array.isArray(data?.data) ? data.data : []);
