import type { Metadata } from "next";
import { mapPlaylistDetail } from "@/lib/api/playlists";
import { de } from "@/lib/artist-name";
import { getPublicJson } from "@/lib/catalog";
import { hasEmail, publicDescription } from "@/lib/json-ld";
import { SITE_NAME } from "@/lib/site";

const KINDS = { album: "l’album", ep: "l’EP", demo: "la démo", playlist: "la playlist" };

/** Titles of a release, album or playlist page. The API opens an album under all three addresses: /releases is the one to index. */
export async function collectionMetadata(endpoint: "releases" | "albums" | "playlists", slug: string): Promise<Metadata> {
  const { data } = await getPublicJson(`/${endpoint}/${encodeURIComponent(slug)}`);
  if (!data) return { title: { releases: "Sortie", albums: "Album", playlists: "Playlist" }[endpoint] };

  const item = mapPlaylistDetail(data);
  const isPlaylist = item.kind === "playlist";
  // Never the author of a playlist: a listener's name can be their e-mail address.
  const name = isPlaylist ? "" : item.user.full_name || item.user.username;
  const artist = hasEmail(name) ? "" : name;
  const title = artist ? `${item.title} · ${artist}` : isPlaylist ? `${item.title} · Playlist` : item.title;
  const description = publicDescription(item.description)
    ?? `Écoute ${KINDS[item.kind]} ${item.title}${artist ? ` ${de(artist)}` : ""} sur rapgospel.org.`;
  const url = `/${isPlaylist ? "playlists" : "releases"}/${encodeURIComponent(item.slug)}`;
  const image = item.cover_url.large;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { siteName: SITE_NAME, locale: "fr_FR", title, description, type: isPlaylist ? "music.playlist" : "music.album", url, images: image ? [image] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", title, description },
  };
}
