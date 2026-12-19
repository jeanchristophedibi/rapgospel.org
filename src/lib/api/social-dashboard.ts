import { authedFetch } from "@/lib/authed-fetch";
import { mapPlaylistListItem, type PlaylistListItem } from "@/lib/api/playlists";
import { mapTrackListItem, type TrackListItem } from "@/lib/api/tracks";
import { listenerFetch, resolveListenerErrorMessage } from "@/lib/api-base-url";

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? null;
}

function getAuthHeaders() {
  return { Accept: "application/json" };
}

export type PlayerBootstrap = {
  source: "playlist" | "tracks";
  playlist: PlaylistListItem | null;
  tracks: TrackListItem[];
  current_track: TrackListItem | null;
};

export async function fetchPlayerBootstrap() {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await listenerFetch(`${apiBaseUrl}/player/bootstrap`, {
    headers: {
      Accept: "application/json",
    },
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to load player bootstrap (${response.status}).`));
  }

  const record = payload as Record<string, unknown>;

  return {
    source: record.source === "playlist" ? "playlist" : "tracks",
    playlist: record.playlist ? mapPlaylistListItem(record.playlist) : null,
    tracks: Array.isArray(record.tracks) ? record.tracks.map(mapTrackListItem) as TrackListItem[] : [],
    current_track: record.current_track ? mapTrackListItem(record.current_track) : null,
  } satisfies PlayerBootstrap;
}

export async function toggleArtistFollow(username: string, follow: boolean) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await authedFetch(`${apiBaseUrl}/artists/${username}/follow`, {
    method: follow ? "POST" : "DELETE",
    headers: getAuthHeaders(),
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to update follow (${response.status}).`));
  }

  return {
    following: Boolean((payload as Record<string, unknown>).following),
    followers_count: Number((payload as Record<string, unknown>).followers_count ?? 0),
  };
}

export async function toggleTrackSave(slug: string, save: boolean) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await authedFetch(`${apiBaseUrl}/tracks/${slug}/save`, {
    method: save ? "POST" : "DELETE",
    headers: getAuthHeaders(),
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to update save (${response.status}).`));
  }

  return {
    saved: Boolean((payload as Record<string, unknown>).saved),
    saves_count: Number((payload as Record<string, unknown>).saves_count ?? 0),
  };
}

export async function togglePlaylistSave(slug: string, save: boolean) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await authedFetch(`${apiBaseUrl}/playlists/${slug}/save`, {
    method: save ? "POST" : "DELETE",
    headers: getAuthHeaders(),
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to update playlist save (${response.status}).`));
  }

  return {
    saved: Boolean((payload as Record<string, unknown>).saved),
    saves_count: Number((payload as Record<string, unknown>).saves_count ?? 0),
  };
}

export async function toggleEventSave(slug: string, save: boolean) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await authedFetch(`${apiBaseUrl}/events/${slug}/save`, {
    method: save ? "POST" : "DELETE",
    headers: getAuthHeaders(),
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to update event save (${response.status}).`));
  }

  return {
    saved: Boolean((payload as Record<string, unknown>).saved),
    saves_count: Number((payload as Record<string, unknown>).saves_count ?? 0),
  };
}

export async function sendTrackListen(slug: string, source: string) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return;
  }

  await authedFetch(`${apiBaseUrl}/tracks/${slug}/listen`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ source }),
  }).catch(() => undefined);
}
