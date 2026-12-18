import type { EntityId, Playlist } from "@/data/home-data";
import { mapPlaylistListItem, type PlaylistListItem } from "@/lib/api/playlists";

const DEFAULT_IMAGE = "/images/default-sq1.jpg";
const PUBLIC_API_BASE_URL = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";

export type FeaturedLabelItem = {
  id: EntityId;
  username: string;
  title: string;
  image: string;
  city: string;
  bio: string;
};

export type TracksDiscoverPayload = {
  featuredAlbums: PlaylistListItem[];
  curatedPlaylists: PlaylistListItem[];
  featuredLabels: FeaturedLabelItem[];
};

function normalizeId(value: unknown, fallbackKey: string): EntityId {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value) {
    return value;
  }

  return fallbackKey;
}

function mapFeaturedLabel(value: unknown): FeaturedLabelItem {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const username = typeof item.username === "string" && item.username ? item.username : "rapgospel";

  return {
    id: normalizeId(item.id, username),
    username,
    title: typeof item.title === "string" && item.title ? item.title : username,
    image: typeof item.image === "string" && item.image ? item.image : DEFAULT_IMAGE,
    city: typeof item.city === "string" ? item.city : "",
    bio: typeof item.bio === "string" ? item.bio : "",
  };
}

export function getTracksDiscoverApiBaseUrl() {
  return PUBLIC_API_BASE_URL || null;
}

export function mapTracksDiscoverPayload(payload: Record<string, unknown>): TracksDiscoverPayload {
  return {
    featuredAlbums: Array.isArray(payload.featured_albums) ? payload.featured_albums.map(mapPlaylistListItem) : [],
    curatedPlaylists: Array.isArray(payload.curated_playlists) ? payload.curated_playlists.map(mapPlaylistListItem) : [],
    featuredLabels: Array.isArray(payload.featured_labels) ? payload.featured_labels.map(mapFeaturedLabel) : [],
  };
}

export type { Playlist, PlaylistListItem };
