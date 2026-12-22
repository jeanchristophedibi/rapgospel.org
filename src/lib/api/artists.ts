import type { Artist, EntityId, Event, Playlist, Release, Track, UserRef, Cover } from "@/data/home-data";
import { mapExternalTrackLinks, normalizeTrackPlaybackMode, normalizeTrackSource } from "@/lib/track-playback";

const DEFAULT_COVER = "/images/default-sq1.jpg";
const PUBLIC_API_BASE_URL = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";

function resolveMediaUrl(value: unknown) {
  if (typeof value !== "string") {
    return "";
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }

  if (!PUBLIC_API_BASE_URL) {
    return trimmed;
  }

  const origin = (() => {
    try {
      return new URL(PUBLIC_API_BASE_URL).origin;
    } catch {
      return "";
    }
  })();

  if (!origin) {
    return trimmed;
  }

  try {
    return new URL(trimmed, `${origin}/`).toString();
  } catch {
    return trimmed;
  }
}

export type ArtistFilter = "all" | "rising" | "established";

export type ArtistListItem = Artist & {
  city: string;
  country: string;
  badge: "rising" | "established";
  bio: string;
};

export type ArtistPlatformLink = {
  platform: string;
  label: string;
  url: string;
  is_featured: boolean;
};

export type ArtistDetailItem = ArtistListItem & {
  tracks: Track[];
  playlists: Playlist[];
  events: Event[];
  releases: Release[];
  platform_links: ArtistPlatformLink[];
  smart_links: ArtistSmartLink[];
  members: ArtistMember[];
  /** Tracks of other artists this one accepted a credit on. */
  credited_tracks: Track[];
};

/** Someone of the group. */
export type ArtistMember = { name: string; role: string };

export type ArtistSmartLink = { title: string; url: string; cover_url: string; upcoming: boolean };

/** A published smart link of the artist. Only web addresses are kept: the value becomes a link. */
function mapSmartLink(value: unknown): ArtistSmartLink | null {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const url = typeof item.public_url === "string" && /^https?:\/\//.test(item.public_url) ? item.public_url : "";
  if (!url || typeof item.title !== "string") return null;
  return { title: item.title, url, cover_url: typeof item.cover_url === "string" ? item.cover_url : "", upcoming: item.upcoming === true };
}

function mapMember(value: unknown): ArtistMember | null {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  if (typeof item.name !== "string" || !item.name) return null;
  return { name: item.name, role: typeof item.role === "string" ? item.role : "" };
}

function normalizeCover(value: unknown): Cover {
  if (typeof value === "string" && value) {
    return {
      small: value,
      medium: value,
      large: value,
      cropped_image: value,
    };
  }

  if (typeof value === "object" && value !== null) {
    const cover = value as Record<string, unknown>;
    const small = typeof cover.small === "string" && cover.small ? cover.small : DEFAULT_COVER;
    const medium = typeof cover.medium === "string" && cover.medium ? cover.medium : small;
    const large = typeof cover.large === "string" && cover.large ? cover.large : medium;
    const cropped = typeof cover.cropped_image === "string" && cover.cropped_image ? cover.cropped_image : medium;

    return {
      small,
      medium,
      large,
      cropped_image: cropped,
    };
  }

  return {
    small: DEFAULT_COVER,
    medium: DEFAULT_COVER,
    large: DEFAULT_COVER,
    cropped_image: DEFAULT_COVER,
  };
}

// Profiles without a user account have no username: derive it from the stage name, like the artist URL.
function usernameFromName(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function normalizeUser(value: unknown): UserRef {
  if (typeof value === "object" && value !== null) {
    const user = value as Record<string, unknown>;
    const username =
      (typeof user.username === "string" && user.username) ||
      (typeof user.name === "string" && user.name) ||
      (typeof user.full_name === "string" && usernameFromName(user.full_name)) ||
      "rapgospel";
    const fullName =
      (typeof user.full_name === "string" && user.full_name) ||
      (typeof user.name === "string" && user.name) ||
      username;

    return {
      username,
      full_name: fullName,
      name: fullName,
      avatar_url: normalizeCover(user.avatar_url),
    };
  }

  return {
    username: "rapgospel",
    full_name: "RapGospel",
    name: "RapGospel",
    avatar_url: normalizeCover(null),
  };
}

function normalizeId(value: unknown, fallbackKey: string): EntityId {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value) {
    return value;
  }

  return fallbackKey;
}

function slugifyArtistUsername(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-") || "rapgospel";
}

function normalizeBibliography(value: unknown) {
  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "object" && value !== null) {
    const bibliography = value as Record<string, unknown>;
    const parts = [
      typeof bibliography.origin === "string" && bibliography.origin ? `Origin: ${bibliography.origin}` : null,
      typeof bibliography.style === "string" && bibliography.style ? `Style: ${bibliography.style}` : null,
    ].filter((part): part is string => Boolean(part));

    return parts.join("\n");
  }

  return "";
}

function mapPlatformLink(value: unknown): ArtistPlatformLink | null {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const url = typeof item.url === "string" ? item.url.trim() : "";

  if (!url) return null;

  const platform = typeof item.platform === "string" ? item.platform : "other";

  return {
    platform,
    label: typeof item.label === "string" && item.label.trim() ? item.label.trim() : platform,
    url,
    is_featured: Boolean(item.is_featured),
  };
}

export function getPublicArtistsApiBaseUrl() {
  return PUBLIC_API_BASE_URL || null;
}

export function mapArtistListItem(value: unknown): ArtistListItem {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const fullName = typeof item.full_name === "string" && item.full_name.trim()
    ? item.full_name.trim()
    : typeof item.name === "string" && item.name.trim()
      ? item.name.trim()
      : "RapGospel";
  const username = typeof item.username === "string" && item.username.trim()
    ? item.username.trim()
    : slugifyArtistUsername(fullName);

  return {
    id: normalizeId(item.id, username),
    username,
    full_name: fullName,
    tracks_count: Number(item.tracks_count ?? 0),
    followers_count: Number(item.followers_count ?? 0),
    is_featured: Boolean(item.is_featured),
    avatar_url: normalizeCover(item.avatar_url),
    bibliography: normalizeBibliography(item.bibliography),
    catalog_import_status: typeof item.catalog_import_status === "string" ? item.catalog_import_status : "",
    bio_source_url: typeof item.bio_source_url === "string" ? item.bio_source_url : "",
    city: typeof item.city === "string" ? item.city : "",
    country: typeof item.country === "string" ? item.country : "",
    badge: item.badge === "rising" ? "rising" : "established",
    bio: typeof item.bio === "string" ? item.bio : "",
  };
}

function mapTrack(value: unknown): Track {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const slug = typeof item.slug === "string" ? item.slug : String(item.id ?? "");

  return {
    id: normalizeId(item.id, slug),
    slug,
    title: typeof item.title === "string" ? item.title : "Untitled track",
    cover_url: normalizeCover(item.cover_url),
    user: normalizeUser(item.user),
    audio_url: resolveMediaUrl(item.audio_url),
    source: normalizeTrackSource(item.source),
    playback_mode: normalizeTrackPlaybackMode(item.playback_mode),
    redirect_url: typeof item.redirect_url === "string" ? item.redirect_url : "",
    external_links: mapExternalTrackLinks(item.external_links),
    duration: typeof item.duration === "number" ? item.duration : null,
    release_title: typeof item.release_title === "string" ? item.release_title : undefined,
  };
}

function mapPlaylist(value: unknown): Playlist {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const slug = typeof item.slug === "string" ? item.slug : String(item.id ?? "");

  return {
    id: normalizeId(item.id, slug),
    slug,
    title: typeof item.title === "string" ? item.title : "Untitled playlist",
    tracks_count: Number(item.tracks_count ?? 0),
    cover_url: normalizeCover(item.cover_url),
    user: normalizeUser(item.user),
  };
}

function mapEvent(value: unknown): Event {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const slug = typeof item.slug === "string" ? item.slug : String(item.id ?? "");

  return {
    id: normalizeId(item.id, slug),
    slug,
    title: typeof item.title === "string" ? item.title : "Untitled event",
    description: typeof item.description === "string" ? item.description : "",
    online: Boolean(item.online),
    event_start: typeof item.event_start === "string" ? item.event_start : new Date().toISOString(),
    venue: typeof item.venue === "string" ? item.venue : undefined,
    city: typeof item.city === "string" ? item.city : undefined,
    cover_url: normalizeCover(item.cover_url),
    author: normalizeUser(item.author ?? item.user),
  };
}

function mapRelease(value: unknown): Release {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const slug = typeof item.slug === "string" ? item.slug : String(item.id ?? "");

  return {
    id: normalizeId(item.id, slug),
    slug,
    title: typeof item.title === "string" ? item.title : "Untitled release",
    cover_url: normalizeCover(item.cover_url),
    user: normalizeUser(item.user),
    kind: typeof item.kind === "string" ? item.kind : undefined,
    release_date: typeof item.release_date === "string" ? item.release_date : undefined,
  };
}

export function mapArtistDetail(payload: Record<string, unknown>): ArtistDetailItem {
  const artist = mapArtistListItem(payload.artist ?? payload.data ?? payload);

  return {
    ...artist,
    tracks: Array.isArray(payload.tracks) ? payload.tracks.map(mapTrack) : [],
    playlists: Array.isArray(payload.playlists) ? payload.playlists.map(mapPlaylist) : [],
    events: Array.isArray(payload.events) ? payload.events.map(mapEvent) : [],
    releases: Array.isArray(payload.releases) ? payload.releases.map(mapRelease) : [],
    platform_links: Array.isArray(payload.platform_links) ? payload.platform_links.map(mapPlatformLink).filter((value): value is ArtistPlatformLink => value !== null) : [],
    smart_links: Array.isArray(payload.smart_links) ? payload.smart_links.map(mapSmartLink).filter((value): value is ArtistSmartLink => value !== null) : [],
    members: Array.isArray(payload.members) ? payload.members.map(mapMember).filter((value): value is ArtistMember => value !== null) : [],
    credited_tracks: Array.isArray(payload.credited_tracks) ? payload.credited_tracks.map(mapTrack) : [],
  };
}
