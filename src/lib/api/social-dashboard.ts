import { getBackendAuthToken, handleUnauthenticated } from "@/lib/auth-token";
import { mapArtistListItem, type ArtistListItem } from "@/lib/api/artists";
import { mapEventListItem, type EventListItem } from "@/lib/api/events";
import { mapPlaylistListItem, type PlaylistListItem } from "@/lib/api/playlists";
import { mapTrackListItem, type TrackListItem } from "@/lib/api/tracks";
import { listenerFetch, resolveListenerErrorMessage } from "@/lib/api-base-url";

export type DashboardSummary = {
  orders_count: number;
  tickets_count: number;
  saved_tracks_count: number;
  downloads_count: number;
  listens_count: number;
  followers_count: number;
  following_count: number;
};

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? null;
}

function getAuthHeaders() {
  const token = getBackendAuthToken();
  if (!token) {
    throw new Error("Missing authenticated session.");
  }

  return {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchDashboardSummary() {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await listenerFetch(`${apiBaseUrl}/dashboard/summary`, {
    headers: getAuthHeaders(),
  });
  const payload = await response.json().catch(() => ({}));

  if (response.status === 401) {
    await handleUnauthenticated();
    throw new Error("Session expired. Redirecting to sign in.");
  }

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to load dashboard summary (${response.status}).`));
  }

  return {
    orders_count: Number((payload as Record<string, unknown>).orders_count ?? 0),
    tickets_count: Number((payload as Record<string, unknown>).tickets_count ?? 0),
    saved_tracks_count: Number((payload as Record<string, unknown>).saved_tracks_count ?? 0),
    downloads_count: Number((payload as Record<string, unknown>).downloads_count ?? 0),
    listens_count: Number((payload as Record<string, unknown>).listens_count ?? 0),
    followers_count: Number((payload as Record<string, unknown>).followers_count ?? 0),
    following_count: Number((payload as Record<string, unknown>).following_count ?? 0),
  } satisfies DashboardSummary;
}

export async function fetchDashboardSavedTracks() {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await listenerFetch(`${apiBaseUrl}/dashboard/saved-tracks?per_page=4`, {
    headers: getAuthHeaders(),
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to load saved tracks (${response.status}).`));
  }

  const rawItems = Array.isArray((payload as Record<string, unknown>).data)
    ? ((payload as Record<string, unknown>).data as unknown[])
    : [];
  return rawItems.map(mapTrackListItem) as TrackListItem[];
}

export async function fetchDashboardFollowingArtists() {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await listenerFetch(`${apiBaseUrl}/dashboard/following-artists?per_page=4`, {
    headers: getAuthHeaders(),
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to load following artists (${response.status}).`));
  }

  const rawItems = Array.isArray((payload as Record<string, unknown>).data)
    ? ((payload as Record<string, unknown>).data as unknown[])
    : [];
  return rawItems.map(mapArtistListItem) as ArtistListItem[];
}

export async function fetchDashboardSavedPlaylists() {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await listenerFetch(`${apiBaseUrl}/dashboard/saved-playlists?per_page=4`, {
    headers: getAuthHeaders(),
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to load saved playlists (${response.status}).`));
  }

  const rawItems = Array.isArray((payload as Record<string, unknown>).data)
    ? ((payload as Record<string, unknown>).data as unknown[])
    : [];
  return rawItems.map(mapPlaylistListItem) as PlaylistListItem[];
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

export async function fetchDashboardSavedEvents() {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await listenerFetch(`${apiBaseUrl}/dashboard/saved-events?per_page=4`, {
    headers: getAuthHeaders(),
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(resolveListenerErrorMessage(response.status, payload, `Unable to load saved events (${response.status}).`));
  }

  const rawItems = Array.isArray((payload as Record<string, unknown>).data)
    ? ((payload as Record<string, unknown>).data as unknown[])
    : [];
  return rawItems.map(mapEventListItem) as EventListItem[];
}

export async function toggleArtistFollow(username: string, follow: boolean) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
  }

  const response = await listenerFetch(`${apiBaseUrl}/artists/${username}/follow`, {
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

  const response = await listenerFetch(`${apiBaseUrl}/tracks/${slug}/save`, {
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

  const response = await listenerFetch(`${apiBaseUrl}/playlists/${slug}/save`, {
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

  const response = await listenerFetch(`${apiBaseUrl}/events/${slug}/save`, {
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

export async function sendTrackListen(slug: string, source: string, token?: string | null) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return;
  }

  await listenerFetch(`${apiBaseUrl}/tracks/${slug}/listen`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ source }),
  }).catch(() => undefined);
}
