import { authedFetch } from "@/lib/authed-fetch";
import { mapTrackListItem } from "@/lib/api/tracks";
import { listenerFetch, resolveListenerErrorMessage } from "@/lib/api-base-url";

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? null;
}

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
    tracks: Array.isArray(record.tracks) ? record.tracks.map(mapTrackListItem) : [],
    current_track: record.current_track ? mapTrackListItem(record.current_track) : null,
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
