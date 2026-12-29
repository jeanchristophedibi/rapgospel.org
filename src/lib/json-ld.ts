import type { UserRef } from "@/data/home-data";

// schema.org data for search engines: only what the page shows and the API gives. `site`: the address of the site (src/lib/site.ts).

/** For a <script>: titles and names come from artists, and "</script>" in one of them would close the tag. */
export const jsonLdText = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");

export const hasEmail = (text: string) => /\S@\S+\.\S/.test(text);

/** A text written by an artist, for search engines and shared links: 200 characters at most, none when it holds an e-mail address. */
export const publicDescription = (text?: string | null) => (text && !hasEmail(text) ? text.slice(0, 200) : undefined);

const GENRE = "Rap gospel";

/** The full address of a picture; none for the site's default one, which says nothing of the work. */
const picture = (site: string, url: string) => (URL.canParse(url, site) && !url.includes("/default-sq1.") ? new URL(url, site).toString() : undefined);

/** 215 seconds -> PT215S. */
const duration = (seconds?: number | null) => (seconds ? `PT${Math.round(seconds)}S` : undefined);

/** The day alone, or the year or month when that is all we know. */
const day = (date: unknown) => (typeof date === "string" ? date.match(/^\d{4}(-\d{2}(-\d{2})?)?/)?.[0] : undefined);

const pageOf = (site: string, path: string, slug: string) => `${site}/${path}/${encodeURIComponent(slug)}`;

function artistRef(site: string, user: UserRef) {
  const name = user.full_name || user.name || user.username;
  return hasEmail(name) || hasEmail(user.username) ? undefined : { "@type": "MusicGroup", name, url: pageOf(site, "artists", user.username) };
}

type Recording = { slug: string; title: string; user: UserRef; duration?: number | null; release_title?: string; cover_url: { large: string } };

export function trackJsonLd(site: string, track: Recording, releaseDate: unknown) {
  return {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    name: track.title,
    genre: GENRE,
    url: pageOf(site, "tracks", track.slug),
    image: picture(site, track.cover_url.large),
    duration: duration(track.duration),
    datePublished: day(releaseDate),
    byArtist: artistRef(site, track.user),
    inAlbum: track.release_title ? { "@type": "MusicAlbum", name: track.release_title } : undefined,
  };
}

export function artistJsonLd(site: string, artist: { username: string; full_name?: string; bio: string; avatar_url: { large: string }; platform_links: { url: string }[] }) {
  const links = artist.platform_links.map((link) => link.url).filter((url) => /^https?:\/\//.test(url));
  return {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    name: artist.full_name && !hasEmail(artist.full_name) ? artist.full_name : artist.username,
    genre: GENRE,
    description: publicDescription(artist.bio),
    url: pageOf(site, "artists", artist.username),
    image: picture(site, artist.avatar_url.large),
    sameAs: links.length ? links : undefined,
  };
}

const RELEASE_TYPES: Record<string, string | undefined> = { album: "https://schema.org/AlbumRelease", ep: "https://schema.org/EPRelease" };

export function albumJsonLd(site: string, album: Omit<Recording, "duration" | "release_title"> & { kind: string; release_date?: string; tracks: Pick<Recording, "slug" | "title" | "duration">[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "MusicAlbum",
    name: album.title,
    url: pageOf(site, "releases", album.slug),
    image: picture(site, album.cover_url.large),
    datePublished: day(album.release_date),
    albumReleaseType: RELEASE_TYPES[album.kind],
    byArtist: artistRef(site, album.user),
    numTracks: album.tracks.length || undefined,
    track: album.tracks.length ? album.tracks.map((track) => ({ "@type": "MusicRecording", name: track.title, url: pageOf(site, "tracks", track.slug), duration: duration(track.duration) })) : undefined,
  };
}

/** No author: the API gives a username, not whether it is a person or the team. */
export function articleJsonLd(site: string, article: { slug: string; title: string; excerpt: string; created_at: string; category: { name: string } | null; cover_url: { large: string } }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: publicDescription(article.excerpt),
    url: pageOf(site, "articles", article.slug),
    image: picture(site, article.cover_url.large),
    datePublished: day(article.created_at),
    articleSection: article.category?.name || undefined,
  };
}
