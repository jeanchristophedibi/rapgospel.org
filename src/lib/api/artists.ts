import type { Cover } from "@/data/home-data";

const DEFAULT_COVER = "/images/default-sq1.jpg";

type ArtistListItem = {
  username: string;
  full_name: string;
  avatar_url: Cover;
  bio: string;
};

type ArtistDetailItem = ArtistListItem & {
  platform_links: { url: string }[];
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

function slugifyArtistUsername(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-") || "rapgospel";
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
    username,
    full_name: fullName,
    avatar_url: normalizeCover(item.avatar_url),
    bio: typeof item.bio === "string" ? item.bio : "",
  };
}

export function mapArtistDetail(payload: Record<string, unknown>): ArtistDetailItem {
  const links = Array.isArray(payload.platform_links) ? (payload.platform_links as ({ url?: unknown } | null)[]) : [];

  return {
    ...mapArtistListItem(payload.artist ?? payload.data ?? payload),
    platform_links: links.map((link) => ({ url: typeof link?.url === "string" ? link.url.trim() : "" })).filter((link) => link.url),
  };
}
