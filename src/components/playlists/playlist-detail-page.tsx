"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Track } from "@/data/home-data";
import { useAuth } from "@/components/auth/auth-provider";
import { usePlayer } from "@/components/player/player-provider";
import { NavbarSection } from "@/components/sections/navbar-section";
import { BackLink } from "@/components/ui/back-link";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { togglePlaylistSave } from "@/lib/api/social-dashboard";
import { getPublicPlaylistsApiBaseUrl, mapPlaylistDetail, mapPlaylistListItem, type PlaylistDetailItem, type PlaylistListItem } from "@/lib/api/playlists";
import { listenerFetch } from "@/lib/api-base-url";

export function PlaylistDetailPage({ slug }: { slug: string }) {
  const { user } = useAuth();
  const { currentTrackId, isPlaying, playTrackList, togglePlayback } = usePlayer();
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const [item, setItem] = useState<PlaylistDetailItem | null>(null);
  const [relatedCollections, setRelatedCollections] = useState<PlaylistListItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [savesCount, setSavesCount] = useState(0);

  const copy = locale === "fr"
    ? {
        back: "Retour aux playlists",
        tracks: "titres",
        tracklist: "Tracklist",
        more: "Plus de collections",
        save: "Sauvegarder",
        saves: "saves",
        play: "Lire",
        pause: "Pause",
        loading: "Chargement de la playlist...",
        failed: "Impossible de charger cette playlist.",
        by: "Par",
        emptyTracks: "Aucun titre n'est encore associe a cette playlist.",
      }
    : {
        back: "Back to playlists",
        tracks: "tracks",
        tracklist: "Tracklist",
        more: "More collections",
        save: "Save",
        saves: "saves",
        play: "Play",
        pause: "Pause",
        loading: "Loading playlist...",
        failed: "Unable to load this playlist.",
        by: "By",
        emptyTracks: "No tracks have been attached to this playlist yet.",
      };

  useEffect(() => {
    const apiBaseUrl = getPublicPlaylistsApiBaseUrl();
    if (!apiBaseUrl) {
      setErrorMessage("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    Promise.all([
      listenerFetch(`${apiBaseUrl}/playlists/${slug}`, {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      }),
      listenerFetch(`${apiBaseUrl}/playlists?per_page=4`, {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      }),
    ])
      .then(async ([detailResponse, listResponse]) => {
        if (!detailResponse.ok) {
          throw new Error(detailResponse.status === 404 ? "Playlist not found." : `Unable to load playlist (${detailResponse.status}).`);
        }

        const detailPayload = (await detailResponse.json()) as Record<string, unknown>;
        const listPayload = listResponse.ok ? (await listResponse.json()) as Record<string, unknown> : { data: [] };

        const nextItem = mapPlaylistDetail(detailPayload);
        const rawRelated = Array.isArray(listPayload.data)
          ? listPayload.data
          : Array.isArray(listPayload.playlists)
            ? listPayload.playlists
            : [];

        setItem(nextItem);
        setRelatedCollections(rawRelated.map(mapPlaylistListItem).filter((entry) => entry.slug !== slug).slice(0, 4));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setItem(null);
        setRelatedCollections([]);
        setErrorMessage(error instanceof Error ? error.message : copy.failed);
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [slug]);

  if (!item) {
    return (
      <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
        <NavbarSection />
        <section className="px-4 py-8 sm:px-8">
          <div className="mx-auto max-w-4xl">
            <div className={isLoading
              ? (isDark ? "rounded-2xl border border-dashed border-white/10 bg-zinc-950/60 px-6 py-5 text-sm text-zinc-400" : "rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-5 text-sm text-stone-600")
              : (isDark ? "rounded-2xl border border-red-500/20 bg-red-500/10 px-6 py-5 text-sm text-red-200" : "rounded-2xl border border-red-300 bg-red-50 px-6 py-5 text-sm text-red-700")}
            >
              {isLoading ? copy.loading : (errorMessage || copy.failed)}
            </div>
          </div>
        </section>
      </main>
    );
  }

  const handleToggleSave = async () => {
    if (!user || !item) {
      return;
    }

    try {
      const payload = await togglePlaylistSave(item.slug, !saved);
      setSaved(payload.saved);
      setSavesCount(payload.saves_count);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : copy.failed);
    }
  };

  const handlePlayFromPlaylist = (trackId: Track["id"]) => {
    if (!item?.tracks.length) {
      return;
    }

    if (currentTrackId === trackId) {
      togglePlayback();
      return;
    }

    playTrackList(item.tracks, trackId);
  };

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <BackLink href="/playlists" label={copy.back} isDark={isDark} />

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="min-w-0">
              <div className="flex items-center gap-4">
                <ImageWithFallback src={item.user.avatar_url.medium} alt={item.user.username} width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
                <div>
                  <p className={isDark ? "text-sm text-zinc-400" : "text-sm text-stone-600"}>{item.user.username}</p>
                  <h1 className="text-3xl font-black tracking-tight md:text-5xl">{item.title}</h1>
                </div>
              </div>

              <div className={isDark ? "mt-8 rounded-[2rem] border border-white/10 bg-zinc-950/80 p-6 md:p-8" : "mt-8 rounded-[2rem] border border-stone-300 bg-white p-6 md:p-8"}>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex rounded-full border border-brand-500/40 bg-brand-600/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">
                    {item.kind}
                  </span>
                  <span className={isDark ? "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.18em] text-zinc-400" : "rounded-full border border-stone-300 bg-stone-50 px-4 py-2 text-xs uppercase tracking-[0.18em] text-stone-500"}>
                    {item.tracks_count} {copy.tracks}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleToggleSave()}
                    disabled={!user}
                    className={isDark ? "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-300 transition hover:text-white disabled:opacity-50" : "rounded-full border border-stone-300 bg-stone-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-stone-700 transition hover:text-stone-950 disabled:opacity-50"}
                  >
                    {saved ? `${copy.save} · ${savesCount || item.saves_count}` : `${copy.save} · ${savesCount || item.saves_count}`}
                  </button>
                </div>

                <p className={isDark ? "mt-6 max-w-3xl text-base leading-8 text-zinc-300" : "mt-6 max-w-3xl text-base leading-8 text-stone-700"}>
                  {item.description}
                </p>
              </div>

              <div className="mt-8">
                <h2 className="text-2xl font-black tracking-tight">{copy.tracklist}</h2>
                <div className="mt-5 space-y-3">
                  {item.tracks.length > 0 ? item.tracks.map((track, index) => (
                    <div
                      key={`${track.slug}-${index}`}
                      className={isDark ? "flex items-center gap-4 rounded-2xl border border-white/10 bg-zinc-950/70 p-4 transition hover:border-white/20" : "flex items-center gap-4 rounded-2xl border border-stone-300 bg-white p-4 transition hover:border-stone-500"}
                    >
                      <span className={isDark ? "w-8 text-sm text-zinc-500" : "w-8 text-sm text-stone-500"}>{String(index + 1).padStart(2, "0")}</span>
                      <Link href={`/tracks/${track.slug}`} className="shrink-0">
                        <ImageWithFallback src={track.cover_url.small} alt={track.title} width={64} height={64} className="h-16 w-16 rounded-xl object-cover" />
                      </Link>
                      <Link href={`/tracks/${track.slug}`} className="min-w-0 flex-1">
                        <p className="truncate text-base font-semibold">{track.title}</p>
                        <p className={isDark ? "truncate text-sm text-zinc-400" : "truncate text-sm text-stone-600"}>{copy.by} {track.user.username}</p>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handlePlayFromPlaylist(track.id)}
                        className={`inline-flex min-w-20 items-center justify-center rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition ${
                          currentTrackId === track.id && isPlaying
                            ? "bg-brand-600 text-white shadow-[0_0_24px_rgba(236,72,153,0.32)]"
                            : isDark
                              ? "border border-white/10 bg-white/5 text-white hover:bg-white/10"
                              : "border border-stone-300 bg-stone-50 text-stone-900 hover:bg-stone-100"
                        }`}
                      >
                        {currentTrackId === track.id && isPlaying ? copy.pause : copy.play}
                      </button>
                      <span className={isDark ? "text-sm text-zinc-500" : "text-sm text-stone-500"}>--:--</span>
                    </div>
                  )) : (
                    <div className={isDark ? "rounded-2xl border border-dashed border-white/10 bg-zinc-950/60 p-6 text-sm text-zinc-400" : "rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-sm text-stone-600"}>
                      {copy.emptyTracks}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <aside className="lg:sticky lg:top-24">
              <div className={isDark ? "overflow-hidden rounded-[2rem] border border-white/10 bg-zinc-950/90" : "overflow-hidden rounded-[2rem] border border-stone-300 bg-white"}>
                <ImageWithFallback src={item.cover_url.medium} alt={item.title} width={640} height={640} className="aspect-square w-full object-cover" />
              </div>

              <div className="mt-6">
                <h3 className="text-lg font-semibold">{copy.more}</h3>
                <div className="mt-4 space-y-3">
                  {relatedCollections.map((related) => (
                    <Link
                      key={related.slug}
                      href={`/playlists/${related.slug}`}
                      className={isDark ? "flex items-center gap-3 rounded-2xl border border-white/10 bg-zinc-950/60 p-3 transition hover:border-white/20" : "flex items-center gap-3 rounded-2xl border border-stone-300 bg-white p-3 transition hover:border-stone-500"}
                    >
                      <ImageWithFallback src={related.cover_url.small} alt={related.title} width={56} height={56} className="h-14 w-14 rounded-xl object-cover" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{related.title}</p>
                        <p className={isDark ? "truncate text-xs text-zinc-500" : "truncate text-xs text-stone-500"}>{related.user.username}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
