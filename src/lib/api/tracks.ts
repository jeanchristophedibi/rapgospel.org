import type { Cover, Track, UserRef } from "@/data/home-data";
import { getApiBaseUrl, listenerFetch, resolveListenerErrorMessage } from "@/lib/api-base-url";
import { getBackendAuthToken } from "@/lib/auth-token";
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

export type TrackTag =
  | "all"
  | "rap-gospel"
  | "gospel-trap"
  | "gospel-hip-hop"
  | "worship-rap"
  | "alternative-gospel"
  | "gospel-rb"
  | "autre";

export const TRACK_GENRE_OPTIONS = [
  { label: "Rap Gospel", value: "Rap Gospel" },
  { label: "Gospel Trap", value: "Gospel Trap" },
  { label: "Gospel Hip-Hop", value: "Gospel Hip-Hop" },
  { label: "Worship Rap", value: "Worship Rap" },
  { label: "Alternative Gospel", value: "Alternative Gospel" },
  { label: "Gospel R&B", value: "Gospel R&B" },
  { label: "Autre", value: "Autre" },
] as const;

export const TRACK_GENRES = TRACK_GENRE_OPTIONS.map((genre) => genre.label) as readonly string[];

export type TrackGenre = (typeof TRACK_GENRES)[number];
export type TrackGenreValue = (typeof TRACK_GENRE_OPTIONS)[number]["value"];

export type TrackSpotifyInfo = {
  url: string;
  track_id: string | null;
  uri: string | null;
  embed_url: string | null;
};

export type TrackListItem = Track & {
  kind: "music" | "podcast";
  tags: string[];
  likes_count: number;
  comments_count: number;
  saves_count: number;
  listens_count: number;
  created_at: string;
  spotify: TrackSpotifyInfo | null;
};

export type TrackDetailItem = Track & {
  kind: "track" | "podcast";
  likes: number;
  saves_count: number;
  listens_count: number;
  description: string;
  genre: string;
  createdAt: string;
  tags: string[];
  comments_count: number;
};

type FetchTracksResult = {
  tracks: TrackListItem[];
  error: string | null;
};

type FetchTrackDetailResult =
  | {
      ok: true;
      track: TrackDetailItem;
      relatedTracks: TrackListItem[];
    }
  | {
      ok: false;
      notFound: boolean;
      error: string;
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
      city: typeof user.city === "string" ? user.city : undefined,
      country: typeof user.country === "string" ? user.country : undefined,
      avatar_url: normalizeCover(user.avatar_url),
    };
  }

  return {
    username: "rapgospel",
    full_name: "RapGospel",
    name: "RapGospel",
    city: undefined,
    country: undefined,
    avatar_url: normalizeCover(null),
  };
}

function resolveTrackUser(value: Record<string, unknown>) {
  const primaryUser = typeof value.user === "object" && value.user !== null
    ? value.user as Record<string, unknown>
    : null;
  const artistUser = typeof value.artist === "object" && value.artist !== null
    ? value.artist as Record<string, unknown>
    : null;
  const authorUser = typeof value.author === "object" && value.author !== null
    ? value.author as Record<string, unknown>
    : null;
  const baseUser = normalizeUser(primaryUser ?? artistUser ?? authorUser);
  const avatarSource =
    (primaryUser && primaryUser.avatar_url) ??
    (artistUser && artistUser.avatar_url) ??
    (authorUser && authorUser.avatar_url) ??
    value.avatar_url;

  return {
    ...baseUser,
    avatar_url: normalizeCover(avatarSource),
  } satisfies UserRef;
}

function getStringArray(value: unknown) {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string" && item.length > 0);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeTrackId(value: unknown, fallbackKey: string) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const numeric = Number(value);
    if (Number.isFinite(numeric)) {
      return numeric;
    }
  }

  let hash = 0;
  for (let index = 0; index < fallbackKey.length; index += 1) {
    hash = (hash * 31 + fallbackKey.charCodeAt(index)) >>> 0;
  }

  return hash || 1;
}

function normalizeSpotifyInfo(value: unknown): TrackSpotifyInfo | null {
  if (typeof value !== "object" || value === null) return null;
  const s = value as Record<string, unknown>;
  const url = typeof s.url === "string" ? s.url : "";
  if (!url) return null;
  return {
    url,
    track_id: typeof s.track_id === "string" ? s.track_id : null,
    uri: typeof s.uri === "string" ? s.uri : null,
    embed_url: typeof s.embed_url === "string" ? s.embed_url : null,
  };
}

export function mapTrackListItem(value: unknown): TrackListItem {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const kind = item.kind === "podcast" ? "podcast" : "music";
  const slug = typeof item.slug === "string" ? item.slug : String(item.id ?? "");
  const user = resolveTrackUser(item);

  return {
    id: normalizeTrackId(item.id, slug),
    slug,
    title: typeof item.title === "string" ? item.title : "Untitled track",
    audio_url: resolveMediaUrl(item.audio_url),
    source: normalizeTrackSource(item.source),
    playback_mode: normalizeTrackPlaybackMode(item.playback_mode),
    redirect_url: typeof item.redirect_url === "string" ? item.redirect_url : "",
    external_links: mapExternalTrackLinks(item.external_links),
    duration: typeof item.duration === "number" ? item.duration : null,
    release_title: typeof item.release_title === "string" ? item.release_title : undefined,
    cover_url: normalizeCover(item.cover_url),
    user: {
      ...user,
      city: typeof item.city === "string" ? item.city : user.city,
      country: typeof item.country === "string" ? item.country : user.country,
    },
    kind,
    tags: getStringArray(item.tags),
    likes_count: Number(item.likes_count ?? item.likes ?? 0),
    comments_count: Number(item.comments_count ?? 0),
    saves_count: Number(item.saves_count ?? 0),
    listens_count: Number(item.listens_count ?? 0),
    created_at: typeof item.created_at === "string" ? item.created_at : new Date().toISOString(),
    spotify: normalizeSpotifyInfo(item.spotify),
  };
}

export function mapTrackDetailItem(value: unknown): TrackDetailItem {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const kind = item.kind === "podcast" ? "podcast" : "track";
  const slug = typeof item.slug === "string" ? item.slug : String(item.id ?? "");
  const user = resolveTrackUser(item);

  return {
    id: normalizeTrackId(item.id, slug),
    slug,
    title: typeof item.title === "string" ? item.title : "Untitled track",
    audio_url: resolveMediaUrl(item.audio_url),
    source: normalizeTrackSource(item.source),
    playback_mode: normalizeTrackPlaybackMode(item.playback_mode),
    redirect_url: typeof item.redirect_url === "string" ? item.redirect_url : "",
    external_links: mapExternalTrackLinks(item.external_links),
    duration: typeof item.duration === "number" ? item.duration : null,
    release_title: typeof item.release_title === "string" ? item.release_title : undefined,
    cover_url: normalizeCover(item.cover_url),
    user,
    kind,
    likes: Number(item.likes_count ?? item.likes ?? 0),
    saves_count: Number(item.saves_count ?? 0),
    listens_count: Number(item.listens_count ?? 0),
    description: typeof item.description === "string" ? item.description : "",
    genre: typeof item.genre === "string" ? item.genre : kind === "podcast" ? "Podcast" : "Rap Gospel",
    createdAt:
      (typeof item.release_date === "string" && item.release_date) ||
      (typeof item.created_at === "string" && item.created_at) ||
      (typeof item.createdAt === "string" && item.createdAt) ||
      new Date().toISOString(),
    tags: getStringArray(item.tags),
    comments_count: Number(item.comments_count ?? 0),
  };
}

export function normalizeTrackTag(value: string | undefined): TrackTag {
  const supported: TrackTag[] = ["all", "rap-gospel", "gospel-trap", "gospel-hip-hop", "worship-rap", "alternative-gospel", "gospel-rb", "autre"];
  return supported.includes((value ?? "all") as TrackTag) ? ((value ?? "all") as TrackTag) : "all";
}

export function getPublicTracksApiBaseUrl() {
  return PUBLIC_API_BASE_URL || null;
}

export async function fetchTracks(tag?: string): Promise<FetchTracksResult> {
  const apiBaseUrl = getApiBaseUrl();

  if (!apiBaseUrl) {
    return {
      tracks: [],
      error: "Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.",
    };
  }

  const url = new URL(`${apiBaseUrl}/tracks`);
  url.searchParams.set("per_page", "24");
  if (tag && tag !== "all") {
    url.searchParams.set("tag", tag);
  }

  try {
    const response = await listenerFetch(url.toString(), {
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        tracks: [],
        error: resolveListenerErrorMessage(response.status, null, `Unable to load tracks (${response.status}).`),
      };
    }

    const payload = (await response.json()) as Record<string, unknown>;
    const rawTracks = Array.isArray(payload.data)
      ? payload.data
      : Array.isArray(payload.tracks)
        ? payload.tracks
        : [];

    return {
      tracks: rawTracks.map(mapTrackListItem),
      error: null,
    };
  } catch {
    return {
      tracks: [],
      error: "Unable to reach tracks endpoint.",
    };
  }
}

export async function fetchTrackDetail(slug: string): Promise<FetchTrackDetailResult> {
  const apiBaseUrl = getApiBaseUrl();

  if (!apiBaseUrl) {
    return {
      ok: false,
      notFound: false,
      error: "Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.",
    };
  }

  try {
    const response = await listenerFetch(`${apiBaseUrl}/tracks/${slug}`, {
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (response.status === 404) {
      return {
        ok: false,
        notFound: true,
        error: "Track not found.",
      };
    }

    if (!response.ok) {
      return {
        ok: false,
        notFound: false,
        error: resolveListenerErrorMessage(response.status, null, `Unable to load track (${response.status}).`),
      };
    }

    const payload = (await response.json()) as Record<string, unknown>;
    const rawTrack = payload.track ?? payload.data ?? payload;
    const rawRelated = Array.isArray(payload.related_tracks) ? payload.related_tracks : [];

    return {
      ok: true,
      track: mapTrackDetailItem(rawTrack),
      relatedTracks: rawRelated.map(mapTrackListItem),
    };
  } catch {
    return {
      ok: false,
      notFound: false,
      error: "Unable to reach track endpoint.",
    };
  }
}

export type CreateTrackPayload = {
  title: string;
  genre: string;
  description: string;
  isPrivate: boolean;
  audioFile: File;
  coverImage: File | null;
};

export type UpdateTrackPayload = {
  slug: string;
  title: string;
  genre: string;
  description: string;
  isPrivate: boolean;
  coverImage?: File | null;
};

export function normalizeTrackGenre(value: string): TrackGenre {
  return TRACK_GENRES.find((genre) => genre === value) ?? TRACK_GENRES[0];
}

export function getTrackGenreValue(value: string): TrackGenreValue {
  const match = TRACK_GENRE_OPTIONS.find((genre) => genre.label === value || genre.value === value);
  return match?.value ?? TRACK_GENRE_OPTIONS[0].value;
}

export type CreateTrackResult =
  | { ok: true; slug: string }
  | { ok: false; error: string };

export async function createTrack(payload: CreateTrackPayload): Promise<CreateTrackResult> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return { ok: false, error: "Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration." };
  }

  const token = getBackendAuthToken();
  if (!token) {
    return { ok: false, error: "Vous devez être connecté pour publier un titre." };
  }

  const formData = new FormData();
  formData.append("title", payload.title);
  formData.append("genre", getTrackGenreValue(payload.genre));
  formData.append("description", payload.description);
  formData.append("price", "0");
  formData.append("visibility", payload.isPrivate ? "private" : "public");
  formData.append("audio_file", payload.audioFile);
  if (payload.coverImage) {
    formData.append("cover_image", payload.coverImage);
  }

  try {
    const response = await listenerFetch(`${apiBaseUrl}/tracks`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json().catch(() => ({})) as Record<string, unknown>;

    if (!response.ok) {
      const errors = typeof data.errors === "object" && data.errors !== null
        ? data.errors as Record<string, unknown>
        : null;
      const firstFieldError = errors
        ? Object.values(errors).find((value) => Array.isArray(value) && typeof value[0] === "string")
        : null;

      return {
        ok: false,
        error: (Array.isArray(firstFieldError) ? String(firstFieldError[0]) : null)
          ?? resolveListenerErrorMessage(response.status, data, `Erreur lors de la publication (${response.status}).`),
      };
    }

    const track = data.track as Record<string, unknown> | undefined;
    return { ok: true, slug: (track?.slug as string) ?? "" };
  } catch {
    return { ok: false, error: "Impossible de joindre le serveur." };
  }
}

export async function updateTrack(payload: UpdateTrackPayload): Promise<CreateTrackResult> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return { ok: false, error: "Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration." };
  }

  const token = getBackendAuthToken();
  if (!token) {
    return { ok: false, error: "Vous devez être connecté pour modifier un titre." };
  }

  const formData = new FormData();
  formData.append("title", payload.title);
  formData.append("genre", getTrackGenreValue(payload.genre));
  formData.append("description", payload.description);
  formData.append("price", "0");
  formData.append("visibility", payload.isPrivate ? "private" : "public");
  if (payload.coverImage) {
    formData.append("cover_image", payload.coverImage);
  }

  try {
    const response = await listenerFetch(`${apiBaseUrl}/tracks/${payload.slug}`, {
      method: "PUT",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json().catch(() => ({})) as Record<string, unknown>;

    if (!response.ok) {
      const errors = typeof data.errors === "object" && data.errors !== null
        ? data.errors as Record<string, unknown>
        : null;
      const firstFieldError = errors
        ? Object.values(errors).find((value) => Array.isArray(value) && typeof value[0] === "string")
        : null;

      return {
        ok: false,
        error: (Array.isArray(firstFieldError) ? String(firstFieldError[0]) : null)
          ?? resolveListenerErrorMessage(response.status, data, `Erreur lors de la mise à jour (${response.status}).`),
      };
    }

    const track = data.track as Record<string, unknown> | undefined;
    return { ok: true, slug: (track?.slug as string) ?? payload.slug };
  } catch {
    return { ok: false, error: "Impossible de joindre le serveur." };
  }
}
