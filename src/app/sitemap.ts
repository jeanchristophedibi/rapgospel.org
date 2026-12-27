import type { MetadataRoute } from "next";
import { fetchApi } from "@/lib/api-base-url";
import { mapArtistListItem } from "@/lib/api/artists";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic"; // built without the API: render per request, the fetches are cached for an hour
const revalidate = 3600;

// A sitemap holds 50,000 addresses at most: five lists of 9,000 stay under it.
const PER_PAGE = 100, MAX_PAGES = 90;

/** Every page of a public list. One that fails or hangs ends that list: the addresses already read are kept. */
async function slugs(path: string, pick: (item: Record<string, unknown>) => unknown): Promise<string[]> {
  const found = new Set<string>();
  try {
    for (let page = 1, last = 1; page <= Math.min(last, MAX_PAGES); page++) {
      const response = await fetchApi(`${path}${path.includes("?") ? "&" : "?"}per_page=${PER_PAGE}&page=${page}`, { headers: { Accept: "application/json" }, next: { revalidate }, signal: AbortSignal.timeout(8000) });
      if (!response.ok) break;
      const payload = (await response.json()) as { data?: Record<string, unknown>[]; meta?: { last_page?: number } };
      for (const value of (payload.data ?? []).map(pick)) if (typeof value === "string" && value) found.add(value);
      last = Number(payload.meta?.last_page) || 1;
    }
  } catch {
    // the API is away: what was read stays
  }
  return [...found];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const bySlug = (item: Record<string, unknown>) => item.slug;
  const [tracks, artists, releases, playlists, articles] = await Promise.all([
    slugs("/tracks", bySlug),
    slugs("/artists", (a) => mapArtistListItem(a).username),
    slugs("/releases", bySlug), // albums, EPs and demos: /releases/… is their canonical address
    slugs("/playlists?kind=playlist", bySlug),
    slugs("/articles", bySlug),
  ]);
  const under = (path: string, names: string[]) => names.map((name) => ({ url: `${SITE_URL}${path}/${encodeURIComponent(name)}` }));
  // No lastModified: the API does not say when an item last changed.
  return [
    ...["", "/tracks", "/artists", "/albums", "/playlists", ...(articles.length ? ["/articles"] : []), "/app", "/about"].map((path) => ({ url: `${SITE_URL}${path}` })),
    ...under("/tracks", tracks), ...under("/artists", artists), ...under("/releases", releases), ...under("/playlists", playlists), ...under("/articles", articles),
  ];
}
