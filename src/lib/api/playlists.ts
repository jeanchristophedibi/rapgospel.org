import type { Cover, UserRef } from "@/data/home-data";

const DEFAULT_COVER = "/images/default-sq1.jpg";

type PlaylistKind = "playlist" | "album" | "ep" | "demo";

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

function normalizeKind(value: unknown): PlaylistKind {
  if (value === "album" || value === "ep" || value === "demo") {
    return value;
  }

  return "playlist";
}

function mapTrack(value: unknown) {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;

  return {
    slug: typeof item.slug === "string" ? item.slug : String(item.id ?? ""),
    title: typeof item.title === "string" ? item.title : "Untitled track",
    duration: typeof item.duration === "number" ? item.duration : null,
  };
}

export function mapPlaylistDetail(payload: Record<string, unknown>) {
  const value = payload.playlist ?? payload.data ?? payload;
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;

  return {
    slug: typeof item.slug === "string" ? item.slug : String(item.id ?? ""),
    title: typeof item.title === "string" ? item.title : "Untitled playlist",
    cover_url: normalizeCover(item.cover_url),
    user: normalizeUser(item.user),
    kind: normalizeKind(item.kind),
    description: typeof item.description === "string" ? item.description : typeof item.summary === "string" ? item.summary : "",
    release_date: typeof item.release_date === "string" ? item.release_date : undefined,
    tracks: Array.isArray(payload.tracks) ? payload.tracks.map(mapTrack) : [],
  };
}
