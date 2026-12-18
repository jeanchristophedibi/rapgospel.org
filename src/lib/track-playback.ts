import type { ExternalTrackLink, Track, TrackPlaybackMode, TrackSource } from "@/data/home-data";

export function normalizeTrackSource(value: unknown): TrackSource {
  return value === "external" ? "external" : "hosted";
}

export function normalizeTrackPlaybackMode(value: unknown): TrackPlaybackMode {
  return value === "redirect" ? "redirect" : "stream";
}

export function mapExternalTrackLink(value: unknown): ExternalTrackLink | null {
  const item = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const url = typeof item.url === "string" ? item.url.trim() : "";

  if (!url) {
    return null;
  }

  return {
    platform: typeof item.platform === "string" && item.platform.trim() ? item.platform.trim() : "external",
    url,
    external_id: typeof item.external_id === "string" && item.external_id.trim() ? item.external_id.trim() : undefined,
    is_primary: Boolean(item.is_primary),
  };
}

export function mapExternalTrackLinks(value: unknown): ExternalTrackLink[] {
  return Array.isArray(value)
    ? value.map(mapExternalTrackLink).filter((item): item is ExternalTrackLink => item !== null)
    : [];
}

export function isExternalTrack(track: Pick<Track, "source"> | null | undefined) {
  return track?.source === "external";
}

export function isHostedTrack(track: Pick<Track, "source"> | null | undefined) {
  return track?.source !== "external";
}

function normalizePlatformKey(platform: string) {
  return platform.trim().toLowerCase();
}

function isSupportedPreferredPlatform(platform: string) {
  const normalized = normalizePlatformKey(platform);
  return normalized === "youtube"
    || normalized === "youtube_music"
    || normalized === "youtube-music"
    || normalized === "youtubemusic"
    || normalized === "soundcloud"
    || normalized === "spotify"
    || normalized === "deezer";
}

function hasValidExternalUrl(url: string) {
  const candidate = getUrlCandidate(url);
  return candidate?.protocol === "https:" || candidate?.protocol === "http:";
}

export function getTrackPrimaryExternalLink(track: Pick<Track, "source" | "redirect_url" | "external_links"> | null | undefined) {
  if (!track || !isExternalTrack(track)) {
    return null;
  }

  const primaryLink = track.external_links.find((item) => item.is_primary && hasValidExternalUrl(item.url));
  if (primaryLink) {
    return primaryLink;
  }

  const preferredLink = track.external_links.find((item) => isSupportedPreferredPlatform(item.platform) && hasValidExternalUrl(item.url));
  if (preferredLink) {
    return preferredLink;
  }

  const firstValidLink = track.external_links.find((item) => hasValidExternalUrl(item.url));
  if (firstValidLink) {
    return firstValidLink;
  }

  if (!track.redirect_url || !hasValidExternalUrl(track.redirect_url)) {
    return null;
  }

  return {
    platform: "external",
    url: track.redirect_url,
    is_primary: true,
  } satisfies ExternalTrackLink;
}

export function getTrackRedirectUrl(track: Pick<Track, "source" | "redirect_url" | "external_links"> | null | undefined) {
  return getTrackPrimaryExternalLink(track)?.url ?? null;
}

export function getTrackPlatformLabel(platform: string) {
  const normalized = platform.trim().toLowerCase();

  switch (normalized) {
    case "spotify":
      return "Spotify";
    case "deezer":
      return "Deezer";
    case "youtube":
      return "YouTube";
    case "youtube_music":
    case "youtube-music":
    case "youtubemusic":
      return "YouTube Music";
    case "apple_music":
    case "apple-music":
    case "applemusic":
      return "Apple Music";
    case "soundcloud":
      return "SoundCloud";
    case "audiomack":
      return "Audiomack";
    case "amazon_music":
    case "amazon-music":
      return "Amazon Music";
    case "tidal":
      return "TIDAL";
    case "boomplay":
      return "Boomplay";
    default:
      return platform || "Lien";
  }
}

function getUrlCandidate(value: string) {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function extractYouTubeVideoId(url: string) {
  const parsed = getUrlCandidate(url);
  if (!parsed) {
    return null;
  }

  if (parsed.hostname.includes("youtu.be")) {
    return parsed.pathname.split("/").filter(Boolean)[0] ?? null;
  }

  if (parsed.searchParams.get("v")) {
    return parsed.searchParams.get("v");
  }

  const segments = parsed.pathname.split("/").filter(Boolean);
  const embedIndex = segments.findIndex((segment) => segment === "embed" || segment === "shorts" || segment === "watch");
  if (embedIndex >= 0 && segments[embedIndex + 1]) {
    return segments[embedIndex + 1];
  }

  return null;
}

function extractSpotifyTrackId(url: string) {
  const parsed = getUrlCandidate(url);
  if (!parsed) {
    return null;
  }

  const segments = parsed.pathname.split("/").filter(Boolean);
  const trackIndex = segments.findIndex((segment) => segment === "track");
  return trackIndex >= 0 ? (segments[trackIndex + 1] ?? null) : null;
}

function extractDeezerTrackId(url: string) {
  const parsed = getUrlCandidate(url);
  if (!parsed) {
    return null;
  }

  const segments = parsed.pathname.split("/").filter(Boolean);
  const trackIndex = segments.findIndex((segment) => segment === "track");
  return trackIndex >= 0 ? (segments[trackIndex + 1] ?? null) : null;
}

function getTrackLinkEmbedUrl(link: ExternalTrackLink | null | undefined) {
  if (!link) {
    return null;
  }

  const platform = link.platform.trim().toLowerCase();

  if (platform === "youtube" || platform === "youtube_music" || platform === "youtube-music" || platform === "youtubemusic") {
    const videoId = link.external_id || extractYouTubeVideoId(link.url);
    return videoId
      ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`
      : null;
  }

  if (platform === "spotify") {
    const trackId = link.external_id || extractSpotifyTrackId(link.url);
    return trackId ? `https://open.spotify.com/embed/track/${trackId}` : null;
  }

  if (platform === "deezer") {
    const trackId = link.external_id || extractDeezerTrackId(link.url);
    return trackId ? `https://widget.deezer.com/widget/dark/track/${trackId}` : null;
  }

  if (platform === "soundcloud") {
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(link.url)}&color=%23A4EE22&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false`;
  }

  return null;
}

export function getTrackEmbedUrl(track: Pick<Track, "source" | "redirect_url" | "external_links"> | null | undefined) {
  if (!track || !isExternalTrack(track)) {
    return null;
  }

  const preferredLinks = [
    ...track.external_links.filter((link) => {
      const platform = link.platform.trim().toLowerCase();
      return platform === "youtube" || platform === "youtube_music" || platform === "youtube-music" || platform === "youtubemusic";
    }),
    ...track.external_links.filter((link) => {
      const platform = link.platform.trim().toLowerCase();
      return platform !== "youtube" && platform !== "youtube_music" && platform !== "youtube-music" && platform !== "youtubemusic";
    }),
  ];

  for (const link of preferredLinks) {
    const embedUrl = getTrackLinkEmbedUrl(link);
    if (embedUrl) {
      return embedUrl;
    }
  }

  return getTrackLinkEmbedUrl(getTrackPrimaryExternalLink(track));
}

export function getTrackSourceLabel(track: Pick<Track, "source"> & Partial<Pick<Track, "redirect_url" | "external_links">>, locale: string) {
  if (track.source === "external") {
    const platform = getTrackPrimaryExternalLink({ source: track.source, redirect_url: track.redirect_url ?? "", external_links: track.external_links ?? [] })?.platform;
    return platform ? getTrackPlatformLabel(platform) : (locale === "fr" ? "Lien" : "Link");
  }

  return "Rap Gospel";
}

export function getTrackActionLabel(track: Pick<Track, "source"> & Partial<Pick<Track, "redirect_url" | "external_links">>, locale: string) {
  if (track.source === "external") {
    return getTrackRedirectCtaLabel({ source: track.source, redirect_url: track.redirect_url ?? "", external_links: track.external_links ?? [] }, locale);
  }

  return locale === "fr" ? "Lire" : "Play";
}

export function getTrackRedirectCtaLabel(track: Pick<Track, "source" | "redirect_url" | "external_links">, locale: string) {
  const platform = getTrackPrimaryExternalLink(track)?.platform;
  const platformLabel = platform ? getTrackPlatformLabel(platform) : null;

  if (!platformLabel) {
    return locale === "fr" ? "Ouvrir" : "Open";
  }

  const prefix = platformLabel.toLowerCase().includes("youtube")
    ? (locale === "fr" ? "Voir sur" : "Watch on")
    : (locale === "fr" ? "Écouter sur" : "Listen on");

  return `${prefix} ${platformLabel}`;
}

export function openTrackRedirect(track: Pick<Track, "source" | "redirect_url" | "external_links"> | null | undefined) {
  const url = getTrackRedirectUrl(track);
  if (!url || typeof window === "undefined") {
    return false;
  }

  window.open(url, "_blank", "noopener,noreferrer");
  return true;
}
