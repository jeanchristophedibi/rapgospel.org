import type { MetadataRoute } from "next";
import { fetchApi } from "@/lib/api-base-url";
import { mapArtistListItem } from "@/lib/api/artists";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic"; // built without the API: render per request, the fetches are cached for an hour
const revalidate = 3600;

// shortcut: first 100 tracks and artists only, paginate once the catalog outgrows that.
async function slugs(path: string, pick: (item: Record<string, unknown>) => unknown): Promise<string[]> {
  try {
    const response = await fetchApi(`${path}?per_page=100`, { headers: { Accept: "application/json" }, next: { revalidate } });
    if (!response.ok) return [];
    const payload = (await response.json()) as { data?: Record<string, unknown>[] };
    return (payload.data ?? []).map(pick).filter((v): v is string => typeof v === "string" && v !== "");
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tracks, artists] = await Promise.all([slugs("/tracks", (t) => t.slug), slugs("/artists", (a) => mapArtistListItem(a).username)]);
  return [
    ...["", "/tracks", "/artists", "/albums", "/playlists", "/app", "/about"].map((path) => ({ url: `${SITE_URL}${path}` })),
    ...tracks.map((slug) => ({ url: `${SITE_URL}/tracks/${encodeURIComponent(slug)}` })),
    ...artists.map((username) => ({ url: `${SITE_URL}/artists/${encodeURIComponent(username)}` })),
  ];
}
