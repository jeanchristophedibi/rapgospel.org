"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { usePlayer } from "@/components/player/player-provider";
import { listenerFetch } from "@/lib/api-base-url";
import { getPublicPlaylistsApiBaseUrl, mapPlaylistDetail, mapPlaylistListItem, type PlaylistListItem } from "@/lib/api/playlists";
import { getPublicTracksApiBaseUrl, mapTrackListItem, type TrackListItem, type TrackTag } from "@/lib/api/tracks";
import { BigPlayButton, MonoLabel, StatusBox, TrackRows, releaseKindLabel, useLecteurTheme, usePlayList } from "@/components/lecteur/lecteur";

const TAGS: { value: TrackTag; fr: string; en: string }[] = [
  { value: "all", fr: "Récents", en: "Latest" },
  { value: "rap-gospel", fr: "Rap gospel", en: "Rap gospel" },
  { value: "gospel-trap", fr: "Gospel trap", en: "Gospel trap" },
  { value: "worship-rap", fr: "Worship rap", en: "Worship rap" },
  { value: "gospel-hip-hop", fr: "Gospel hip-hop", en: "Gospel hip-hop" },
];

const PER_PAGE = 24;

/** `initial` (first page of `selectedTag`) and `initialFeatured` come from the server; without them the page loads them itself. */
export function TracksPage({ selectedTag = "all", initial, initialFeatured }: { selectedTag?: TrackTag; initial?: { tracks: TrackListItem[]; lastPage: number }; initialFeatured?: PlaylistListItem }) {
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const t = useLecteurTheme(isDark);
  const fr = locale === "fr";
  const [tag, setTag] = useState<TrackTag>(selectedTag);
  const [tracks, setTracks] = useState<TrackListItem[]>(initial?.tracks ?? []);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(initial?.lastPage ?? 1);
  const [loading, setLoading] = useState(!initial);
  const [error, setError] = useState<string | null>(null);
  const [featured, setFeatured] = useState<PlaylistListItem | null>(initialFeatured ?? null);
  const [featuredPlaying, setFeaturedPlaying] = useState(false);
  const { playTrackList, togglePlayback, isPlaying } = usePlayer();
  const { play, listPlaying } = usePlayList(tracks);

  const copy = fr
    ? { title: "Titres", playAll: "Tout écouter", pause: "Pause", play: "Lire", listen: "Écouter", newest: "Nouveau", open: "Voir la sortie", more: "Voir plus de titres", loading: "Chargement des titres…", empty: "Aucun titre dans cette catégorie pour le moment.", failed: "Impossible de charger les titres.", tracks: "titres" }
    : { title: "Tracks", playAll: "Play all", pause: "Pause", play: "Play", listen: "Play", newest: "New", open: "Open release", more: "Load more tracks", loading: "Loading tracks…", empty: "No tracks in this category yet.", failed: "Unable to load tracks.", tracks: "tracks" };

  useEffect(() => {
    if (initial && tag === selectedTag && page === 1) {
      setTracks(initial.tracks);
      setLastPage(initial.lastPage);
      setError(null);
      setLoading(false);
      return;
    }
    const base = getPublicTracksApiBaseUrl();
    if (!base) {
      setError(copy.failed);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const url = new URL(`${base}/tracks`);
    url.searchParams.set("per_page", String(PER_PAGE));
    url.searchParams.set("page", String(page));
    if (tag !== "all") url.searchParams.set("tag", tag);
    setLoading(true);
    setError(null);
    listenerFetch(url.toString(), { headers: { Accept: "application/json" }, signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(copy.failed);
        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const raw = Array.isArray(payload.data) ? payload.data : [];
        const meta = (payload.meta ?? {}) as Record<string, unknown>;
        const next = raw.map(mapTrackListItem);
        setTracks((current) => (page === 1 ? next : [...current, ...next]));
        setLastPage(Number(meta.last_page ?? 1));
      })
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setError(reason instanceof Error ? reason.message : copy.failed);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- copy only changes with the locale
  }, [tag, page, initial, selectedTag]);

  useEffect(() => {
    const base = getPublicPlaylistsApiBaseUrl();
    if (!base || initialFeatured) return;
    const controller = new AbortController();
    listenerFetch(`${base}/releases?per_page=1`, { headers: { Accept: "application/json" }, signal: controller.signal })
      .then((response) => (response.ok ? (response.json() as Promise<Record<string, unknown>>) : null))
      .then((payload) => {
        const first = Array.isArray(payload?.data) ? payload.data[0] : null;
        setFeatured(first ? mapPlaylistListItem(first) : null);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [initialFeatured]);

  const chooseTag = (value: TrackTag) => {
    setTag(value);
    setPage(1);
    window.history.replaceState(null, "", value === "all" ? "/tracks" : `/tracks?tag=${value}`);
  };

  const playFeatured = async () => {
    if (!featured) return;
    if (featuredPlaying) {
      togglePlayback();
      return;
    }
    const base = getPublicPlaylistsApiBaseUrl();
    if (!base) return;
    const response = await listenerFetch(`${base}/releases/${featured.slug}`, { headers: { Accept: "application/json" } }).catch(() => null);
    if (!response?.ok) return;
    const detail = mapPlaylistDetail((await response.json()) as Record<string, unknown>);
    if (detail.tracks.length > 0) {
      playTrackList(detail.tracks);
      setFeaturedPlaying(true);
    }
  };

  const featuredDate = featured?.release_date
    ? new Date(featured.release_date).toLocaleDateString(fr ? "fr-FR" : "en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) // UTC: same day on the server and in every browser
    : "";

  return (
    <main className={t.page}>
      <NavbarSection />

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-8 md:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="rg-title">{copy.title}</h1>
          <button
            type="button"
            onClick={() => play()}
            disabled={tracks.length === 0}
            className={`min-h-11 rounded-full border px-5 text-sm font-semibold transition disabled:opacity-40 ${t.pillOn}`}
          >
            {listPlaying ? copy.pause : copy.playAll}
          </button>
        </div>

        {featured ? (
          <div className={`mt-8 grid grid-cols-1 items-center gap-5 rounded-3xl p-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:p-6 ${isDark ? "bg-zinc-900/70" : "border border-stone-200 bg-white"}`}>
            <ImageWithFallback src={featured.cover_url.large} alt="" width={448} height={448} sizes="14rem" preload fetchPriority="high" className="aspect-square w-full max-w-[14rem] rounded-2xl object-cover" />
            <div className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand-500">{[copy.newest, featuredDate].filter(Boolean).join(" · ")}</p>
              <h2 className="mt-2 text-4xl leading-[0.9] sm:text-5xl">{featured.title}</h2>
              <p className={`mt-3 text-sm ${t.muted}`}>
                <span className="font-semibold text-current">{featured.user.full_name}</span> · {releaseKindLabel(featured.kind)} · {featured.tracks_count} {copy.tracks}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <BigPlayButton playing={featuredPlaying && isPlaying} onClick={() => void playFeatured()} label={`${copy.listen} ${featured.title}`} />
                <Link href={`/releases/${featured.slug}`} className={`inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-semibold transition ${t.ghost}`}>{copy.open}</Link>
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
          {TAGS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => chooseTag(item.value)}
              aria-pressed={tag === item.value}
              className={`min-h-11 shrink-0 rounded-full border px-5 text-sm font-semibold transition ${tag === item.value ? t.pillOn : t.ghost}`}
            >
              {fr ? item.fr : item.en}
            </button>
          ))}
        </div>

        <div className="mt-4">
          {error ? (
            <StatusBox isDark={isDark} tone="error">{error}</StatusBox>
          ) : loading && tracks.length === 0 ? (
            // Full-height while loading: the footer stays below the fold instead of jumping.
            <div className="min-h-[100svh]"><StatusBox isDark={isDark}>{copy.loading}</StatusBox></div>
          ) : tracks.length === 0 ? (
            <StatusBox isDark={isDark}>{copy.empty}</StatusBox>
          ) : (
            <TrackRows
              tracks={tracks}
              isDark={isDark}
              labels={copy}
              subtitle={(track) => [track.user.full_name || track.user.name, track.release_title && track.release_title !== track.title ? track.release_title : ""].filter(Boolean).join(" · ")}
            />
          )}
        </div>

        {page < lastPage && !error ? (
          <div className="mt-6 flex justify-center">
            <button type="button" onClick={() => setPage((value) => value + 1)} disabled={loading} className={`min-h-11 rounded-full border px-6 text-sm font-semibold transition disabled:opacity-50 ${t.ghost}`}>
              {loading ? copy.loading : copy.more}
            </button>
          </div>
        ) : null}

        <MonoLabel isDark={isDark} className="mt-6">{tracks.length > 0 ? `${tracks.length} ${copy.tracks}` : ""}</MonoLabel>
      </section>

      <FooterSection />
    </main>
  );
}
