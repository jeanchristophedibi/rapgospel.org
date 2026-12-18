import { fetchApi } from "@/lib/api-base-url";
import { mapArtistListItem } from "@/lib/api/artists";
import { mapPlaylistListItem } from "@/lib/api/playlists";
import { mapTrackListItem } from "@/lib/api/tracks";
import { mockArtists, mockPlaylists, mockTracks } from "./landing-mock";

type LandingTrack = { slug: string; title: string; artist: string };
type LandingPlaylist = { title: string; description: string; slug?: string };

export type LandingData = {
  tracks: LandingTrack[];
  artists: { name: string; username?: string }[];
  playlists: LandingPlaylist[];
  live: { tracks: boolean; artists: boolean; playlists: boolean };
  counts: { tracks: number; artists: number; playlists: number };
};

async function list(path: string): Promise<unknown[] & { total?: number }> {
  try {
    const res = await fetchApi(path, { headers: { Accept: "application/json" }, next: { revalidate: 60 } });
    if (!res.ok) return [];
    const body = (await res.json()) as { data?: unknown; meta?: { total?: number } };
    const items: unknown[] & { total?: number } = Array.isArray(body.data) ? body.data : [];
    items.total = Number(body.meta?.total ?? items.length);
    return items;
  } catch {
    return [];
  }
}

// Each block falls back to the mock catalogue while the hub has no content for it.
export async function getLandingData(): Promise<LandingData> {
  const [t, a, p] = await Promise.all([
    list("/tracks?per_page=9"),
    list("/artists?per_page=12"),
    list("/playlists?kind=playlist&per_page=4"),
  ]);

  const tracks = t.map(mapTrackListItem).map((x) => ({ slug: x.slug, title: x.title, artist: x.user?.name || x.user?.full_name || x.user?.username || "" }));
  const artists = a.map(mapArtistListItem).map((x) => ({ name: x.full_name || x.username, username: x.username }));
  const playlists = p.map(mapPlaylistListItem).map((x) => ({ title: x.title, description: x.summary || x.description, slug: x.slug }));

  return {
    tracks: tracks.length ? tracks : mockTracks,
    artists: artists.length ? artists : mockArtists.map((name) => ({ name })),
    playlists: playlists.length ? playlists : mockPlaylists,
    counts: {
      tracks: tracks.length ? t.total ?? tracks.length : mockTracks.length,
      artists: artists.length ? a.total ?? artists.length : mockArtists.length,
      playlists: playlists.length ? p.total ?? playlists.length : mockPlaylists.length,
    },
    live: { tracks: tracks.length > 0, artists: artists.length > 0, playlists: playlists.length > 0 },
  };
}
