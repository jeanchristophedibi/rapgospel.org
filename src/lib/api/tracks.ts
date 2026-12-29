import type { Cover, Track, UserRef } from "@/data/home-data";
import { getApiBaseUrl, listenerFetch, resolveListenerErrorMessage } from "@/lib/api-base-url";
import { mapExternalTrackLinks, normalizeTrackSource } from "@/lib/track-playback";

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

export type TrackDetailItem = Track & {
  kind: "track" | "podcast";
  description: string;
};

type FetchTrackDetailResult =
  | {
      ok: true;
      track: TrackDetailItem;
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
    };
  }

  if (typeof value === "object" && value !== null) {
    const cover = value as Record<string, unknown>;
    const small = typeof cover.small === "string" && cover.small ? cover.small : DEFAULT_COVER;
    const medium = typeof cover.medium === "string" && cover.medium ? cover.medium : small;
    const large = typeof cover.large === "string" && cover.large ? cover.large : medium;

    return {
      small,
      medium,
      large,
    };
  }

  return {
    small: DEFAULT_COVER,
    medium: DEFAULT_COVER,
    large: DEFAULT_COVER,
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
    };
  }

  return {
    username: "rapgospel",
    full_name: "RapGospel",
    name: "RapGospel",
  };
}

/** The track's artist: `user`, or the older `artist` and `author`. */
function resolveTrackUser(value: Record<string, unknown>) {
  return normalizeUser([value.user, value.artist, value.author].find((user) => typeof user === "object" && user !== null));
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

export function mapTrackListItem(value: unknown): Track {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const slug = typeof item.slug === "string" ? item.slug : String(item.id ?? "");

  return {
    id: normalizeTrackId(item.id, slug),
    slug,
    title: typeof item.title === "string" ? item.title : "Untitled track",
    audio_url: resolveMediaUrl(item.audio_url),
    source: normalizeTrackSource(item.source),
    redirect_url: typeof item.redirect_url === "string" ? item.redirect_url : "",
    external_links: mapExternalTrackLinks(item.external_links),
    duration: typeof item.duration === "number" ? item.duration : null,
    release_title: typeof item.release_title === "string" ? item.release_title : undefined,
    cover_url: normalizeCover(item.cover_url),
    user: resolveTrackUser(item),
  };
}

export function mapTrackDetailItem(value: unknown): TrackDetailItem {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;

  return {
    ...mapTrackListItem(value),
    kind: item.kind === "podcast" ? "podcast" : "track",
    description: typeof item.description === "string" ? item.description : "",
  };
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

    return {
      ok: true,
      track: mapTrackDetailItem(rawTrack),
    };
  } catch {
    return {
      ok: false,
      notFound: false,
      error: "Unable to reach track endpoint.",
    };
  }
}
