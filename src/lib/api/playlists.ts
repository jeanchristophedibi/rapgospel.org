import type { Cover, EntityId, Playlist, Track, UserRef } from "@/data/home-data";
import {
  mapExternalTrackLinks,
  normalizeTrackPlaybackMode,
  normalizeTrackSource,
} from "@/lib/track-playback";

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

export type PlaylistKind = "all" | "playlist" | "album" | "ep" | "demo";

export type PlaylistListItem = Playlist & {
  kind: Exclude<PlaylistKind, "all">;
  summary: string;
  description: string;
  saves_count: number;
  release_date?: string;
};

export type PlaylistDetailItem = PlaylistListItem & {
  tracks: Track[];
};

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

function normalizeKind(value: unknown): Exclude<PlaylistKind, "all"> {
  if (value === "album" || value === "ep" || value === "demo") {
    return value;
  }

  return "playlist";
}

export function getPublicPlaylistsApiBaseUrl() {
  return PUBLIC_API_BASE_URL || null;
}

export function normalizePlaylistKind(value: string | undefined): PlaylistKind {
  const supported: PlaylistKind[] = ["all", "playlist", "album", "ep", "demo"];
  return supported.includes((value ?? "all") as PlaylistKind) ? ((value ?? "all") as PlaylistKind) : "all";
}

export function mapPlaylistListItem(value: unknown): PlaylistListItem {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const slug = typeof item.slug === "string" ? item.slug : String(item.id ?? "");

  return {
    id: normalizeId(item.id, slug),
    slug,
    title: typeof item.title === "string" ? item.title : "Untitled playlist",
    tracks_count: Number(item.tracks_count ?? 0),
    cover_url: normalizeCover(item.cover_url),
    user: normalizeUser(item.user),
    kind: normalizeKind(item.kind),
    summary: typeof item.summary === "string" ? item.summary : typeof item.description === "string" ? item.description : "",
    description: typeof item.description === "string" ? item.description : typeof item.summary === "string" ? item.summary : "",
    saves_count: Number(item.saves_count ?? 0),
    release_date: typeof item.release_date === "string" ? item.release_date : undefined,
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

export function mapPlaylistDetail(payload: Record<string, unknown>): PlaylistDetailItem {
  const playlist = mapPlaylistListItem(payload.playlist ?? payload.data ?? payload);
  const tracks = Array.isArray(payload.tracks) ? payload.tracks.map(mapTrack) : [];

  return {
    ...playlist,
    tracks,
  };
}
