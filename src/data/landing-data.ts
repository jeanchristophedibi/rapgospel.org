import { fetchApi } from "@/lib/api-base-url";
import { mapArtistListItem } from "@/lib/api/artists";
import { mapPlaylistListItem } from "@/lib/api/playlists";
import { mapTrackListItem } from "@/lib/api/tracks";
import type { Track } from "./home-data";
import { mockArtists, mockPlaylists, mockTracks } from "./landing-mock";

type LandingTrack = { slug: string; title: string; artist: string; cover?: string };
type LandingPlaylist = { title: string; description: string; slug?: string };

export type LandingData = {
  tracks: LandingTrack[];
  /** Played by the big player: a sound hosted here if there is one, else the newest. Null when the hub is down. */
  featured: Track | null;
  artists: { name: string; username?: string }[];
  playlists: LandingPlaylist[];
  live: { tracks: boolean; artists: boolean; playlists: boolean };
  counts: { tracks: number; artists: number; playlists: number; releases: number };
};

// null = hub unreachable (use the mock), [] = hub answered with nothing (show nothing).
async function list(path: string): Promise<(unknown[] & { total?: number }) | null> {
  try {
    const res = await fetchApi(path, { headers: { Accept: "application/json" }, next: { revalidate: 60 } });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: unknown; meta?: { total?: number } };
    const items: unknown[] & { total?: number } = Array.isArray(body.data) ? body.data : [];
    items.total = Number(body.meta?.total ?? items.length);
    return items;
  } catch {
    return null;
  }
}

// Each block falls back to the mock catalogue only when the hub cannot be reached.
export async function getLandingData(): Promise<LandingData> {
  // sort=shuffle: the hub draws a new order every hour, the same for every visitor.
  const [t, a, p, r] = await Promise.all([
    list("/tracks?per_page=9"),
    list("/artists?per_page=12&sort=shuffle"),
    list("/playlists?kind=playlist&per_page=4&sort=shuffle"),
    list("/releases?per_page=1"), // EPs and albums: only the total is used
  ]);

  const listed = t?.map(mapTrackListItem) ?? [];
  const featured = listed.find((x) => x.source === "hosted") ?? listed[0] ?? null;
  const tracks = t ? listed.map((x) => ({ slug: x.slug, title: x.title, artist: x.user?.name || x.user?.full_name || x.user?.username || "", cover: x.cover_url?.small || undefined })) : mockTracks;
  const artists = a ? a.map(mapArtistListItem).map((x) => ({ name: x.full_name || x.username, username: x.username })) : mockArtists.map((name) => ({ name }));
  const playlists = p ? p.map(mapPlaylistListItem).map((x) => ({ title: x.title, description: x.summary || x.description, slug: x.slug })) : mockPlaylists;

  return {
    tracks,
    featured,
    artists,
    playlists,
    counts: {
      tracks: t ? t.total ?? tracks.length : tracks.length,
      artists: a ? a.total ?? artists.length : artists.length,
      playlists: p ? p.total ?? playlists.length : playlists.length,
      releases: r?.total ?? 0,
    },
    live: { tracks: Boolean(t), artists: Boolean(a), playlists: Boolean(p) },
  };
}
