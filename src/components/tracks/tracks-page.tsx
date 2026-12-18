"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CuratedPlaylistsSection } from "@/components/sections/curated-playlists-section";
import { FeaturedArtistsSection } from "@/components/sections/featured-artists-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ConstructionPage } from "@/components/system/construction-page";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { usePlayer } from "@/components/player/player-provider";
import { getPublicArtistsApiBaseUrl, mapArtistListItem } from "@/lib/api/artists";
import { getPublicTracksApiBaseUrl, mapTrackListItem, type TrackListItem, type TrackTag } from "@/lib/api/tracks";
import { getTracksDiscoverApiBaseUrl, mapTracksDiscoverPayload, type FeaturedLabelItem, type PlaylistListItem } from "@/lib/api/tracks-discover";
import { getTrackSourceLabel } from "@/lib/track-playback";
import { listenerFetch } from "@/lib/api-base-url";
import { isMaintenanceMessage, toUserFacingErrorMessage } from "@/lib/debug-mode";

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-6 w-6">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 6.5v11l9-5.5z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-6 w-6">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.5v11M15 6.5v11" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35" />
      <circle cx="11" cy="11" r="6.5" />
    </svg>
  );
}

export function TracksPage({
  selectedTag,
}: {
  selectedTag: TrackTag;
}) {
  const { locale, theme } = usePreferences();
  const { currentTrackId, isPlaying, toggleTrack } = usePlayer();
  const isDark = theme === "dark";
  const [tracks, setTracks] = useState<TrackListItem[]>([]);
  const [featuredArtists, setFeaturedArtists] = useState<ReturnType<typeof mapArtistListItem>[]>([]);
  const [featuredAlbums, setFeaturedAlbums] = useState<PlaylistListItem[]>([]);
  const [curatedPlaylists, setCuratedPlaylists] = useState<PlaylistListItem[]>([]);
  const [featuredLabels, setFeaturedLabels] = useState<FeaturedLabelItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [discoverErrorMessage, setDiscoverErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDiscoverLoading, setIsDiscoverLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTracks, setTotalTracks] = useState(0);
  const tracksApiBaseUrl = getPublicTracksApiBaseUrl();
  const discoverApiBaseUrl = getTracksDiscoverApiBaseUrl();
  const lastTracksQueryKeyRef = useRef<string | null>(null);

  const copy =
    locale === "fr"
      ? {
          discover: "Discover",
          tags: {
            all: "Tous",
            "rap-gospel": "Rap Gospel",
            "gospel-trap": "Gospel Trap",
            "gospel-hip-hop": "Gospel Hip-Hop",
            "worship-rap": "Worship Rap",
            "alternative-gospel": "Alternative Gospel",
            "gospel-rb": "Gospel R&B",
            autre: "Autre",
          },
          featuredAlbumsTitle: "Featured Albums",
          featuredAlbumsSubtitle: "Albums highlighted in the same spirit as Rauversion's tracks page",
          curatedTitle: "Curated Playlists",
          curatedSubtitle: "Collections selected for different listening moments",
          labelsTitle: "Featured Labels",
          labelsSubtitle: "Independent structures shaping the scene",
          searchLabel: "Rechercher un titre",
          searchPlaceholder: "Titre, artiste, username, pays...",
          searchResults: "resultats",
          noSearchResults: "Aucun titre ne correspond a votre recherche.",
          previous: "Precedent",
          next: "Suivant",
          page: "Page",
        }
      : {
          discover: "Discover",
          tags: {
            all: "All",
            "rap-gospel": "Rap Gospel",
            "gospel-trap": "Gospel Trap",
            "gospel-hip-hop": "Gospel Hip-Hop",
            "worship-rap": "Worship Rap",
            "alternative-gospel": "Alternative Gospel",
            "gospel-rb": "Gospel R&B",
            autre: "Other",
          },
          featuredAlbumsTitle: "Featured Albums",
          featuredAlbumsSubtitle: "Albums highlighted in the same spirit as Rauversion's tracks page",
          curatedTitle: "Curated Playlists",
          curatedSubtitle: "Collections selected for different listening moments",
          labelsTitle: "Featured Labels",
          labelsSubtitle: "Independent structures shaping the scene",
          searchLabel: "Search tracks",
          searchPlaceholder: "Track title, artist, username, country...",
          searchResults: "results",
          noSearchResults: "No tracks match your search.",
          previous: "Previous",
          next: "Next",
          page: "Page",
        };

  const getTrackHref = (track: TrackListItem) => `/tracks/${track.slug || track.id}`;
  const openLabel = locale === "fr" ? "Ouvrir" : "Open";
  const playLabel = locale === "fr" ? "Lire" : "Play";
  const pauseLabel = locale === "fr" ? "Pause" : "Pause";
  const filteredTracks = tracks;
  const configErrorMessage = !tracksApiBaseUrl || !discoverApiBaseUrl
    ? "Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration."
    : null;
  const isTracksUnderConstruction = !isLoading
    && !isDiscoverLoading
    && !configErrorMessage
    && !errorMessage
    && !discoverErrorMessage
    && tracks.length === 0
    && featuredArtists.length === 0
    && featuredAlbums.length === 0
    && curatedPlaylists.length === 0
    && featuredLabels.length === 0;

  useEffect(() => {
    if (!tracksApiBaseUrl) {
      return;
    }

    const controller = new AbortController();
    const queryKey = `${selectedTag}::${query.trim()}`;
    const shouldResetPage = lastTracksQueryKeyRef.current !== queryKey;
    const requestedPage = shouldResetPage ? 1 : currentPage;
    lastTracksQueryKeyRef.current = queryKey;

    const url = new URL(`${tracksApiBaseUrl}/tracks`);
    url.searchParams.set("per_page", "24");
    url.searchParams.set("page", String(requestedPage));
    if (selectedTag !== "all") {
      url.searchParams.set("tag", selectedTag);
    }
    if (query.trim()) {
      url.searchParams.set("search", query.trim());
    }

    queueMicrotask(() => {
      setIsLoading(true);
      setErrorMessage(null);
    });

    listenerFetch(url.toString(), {
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Unable to load tracks (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const rawTracks = Array.isArray(payload.data)
          ? payload.data
          : Array.isArray(payload.tracks)
            ? payload.tracks
            : [];
        const meta = typeof payload.meta === "object" && payload.meta !== null
          ? payload.meta as Record<string, unknown>
          : null;
        const nextCurrentPage = Number(meta?.current_page ?? payload.current_page ?? requestedPage);
        const nextTotalPages = Number(meta?.last_page ?? payload.last_page ?? 1);
        const nextTotalTracks = Number(meta?.total ?? payload.total ?? rawTracks.length);

        setTracks(rawTracks.map(mapTrackListItem));
        setCurrentPage(Number.isFinite(nextCurrentPage) && nextCurrentPage > 0 ? nextCurrentPage : 1);
        setTotalPages(Number.isFinite(nextTotalPages) && nextTotalPages > 0 ? nextTotalPages : 1);
        setTotalTracks(Number.isFinite(nextTotalTracks) && nextTotalTracks >= 0 ? nextTotalTracks : rawTracks.length);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setTracks([]);
        setTotalPages(1);
        setTotalTracks(0);
        setErrorMessage(toUserFacingErrorMessage(error instanceof Error ? error.message : "Unable to reach tracks endpoint.", locale));
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [currentPage, query, selectedTag, tracksApiBaseUrl]);

  useEffect(() => {
    const apiBaseUrl = getPublicArtistsApiBaseUrl();

    if (!apiBaseUrl) {
      return;
    }

    const controller = new AbortController();
    const url = new URL(`${apiBaseUrl}/artists`);
    url.searchParams.set("per_page", "4");

    listenerFetch(url.toString(), {
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Unable to load featured artists (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const rawArtists = Array.isArray(payload.data)
          ? payload.data
          : Array.isArray(payload.artists)
            ? payload.artists
            : [];

        setFeaturedArtists(rawArtists.map(mapArtistListItem));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!discoverApiBaseUrl) {
      return;
    }

    const controller = new AbortController();
    queueMicrotask(() => {
      setIsDiscoverLoading(true);
      setDiscoverErrorMessage(null);
    });

    listenerFetch(`${discoverApiBaseUrl}/tracks/discover`, {
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Unable to load tracks discover (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const mapped = mapTracksDiscoverPayload(payload);
        setFeaturedAlbums(mapped.featuredAlbums);
        setCuratedPlaylists(mapped.curatedPlaylists);
        setFeaturedLabels(mapped.featuredLabels);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setDiscoverErrorMessage(toUserFacingErrorMessage(error instanceof Error ? error.message : "Unable to reach tracks discover endpoint.", locale));
      })
      .finally(() => {
        setIsDiscoverLoading(false);
      });

    return () => controller.abort();
  }, [discoverApiBaseUrl]);

  if (isTracksUnderConstruction) {
    return (
      <ConstructionPage
        title={locale === "fr" ? "Catalogue titres en construction" : "Tracks catalog under construction"}
        description={locale === "fr"
          ? "Les retours API du catalogue, des sections discover et des modules editoriaux sont encore vides. Cette page sera affichée normalement dès que plusieurs blocs auront du contenu."
          : "The catalog, discover, and editorial API responses are still empty. This page will render normally once multiple blocks have content."}
        primaryHref="/tracks"
        primaryLabel={locale === "fr" ? "Recharger la page" : "Reload page"}
        secondaryHref="/"
        secondaryLabel={locale === "fr" ? "Retour a l'accueil" : "Back home"}
      />
    );
  }

  if (isMaintenanceMessage(errorMessage, locale) || isMaintenanceMessage(discoverErrorMessage, locale)) {
    return (
      <ConstructionPage
        title={locale === "fr" ? "Catalogue en construction" : "Catalog under construction"}
        description={locale === "fr"
          ? "Le catalogue et les sections editoriales ne renvoient pas encore un contenu stable. La page adopte donc le meme rendu site en construction."
          : "The catalog and editorial sections do not return stable content yet. The page therefore switches to the same under construction layout."}
        primaryHref="/"
        primaryLabel={locale === "fr" ? "Retour a l'accueil" : "Back home"}
        secondaryLabel={locale === "fr" ? "Recharger la page" : "Reload page"}
        onSecondaryClick={() => {
          window.location.reload();
        }}
      />
    );
  }

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-8 sm:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-black tracking-tighter sm:text-5xl md:text-6xl">{copy.discover}</h1>

          <div className="-mx-1 mt-8 flex gap-3 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {(Object.keys(copy.tags) as TrackTag[]).map((tag, index) => {
              const active = selectedTag === tag;

              return (
                <Link
                  key={tag}
                  href={tag === "all" ? "/tracks" : `/tracks?tag=${tag}`}
                  className={`shrink-0 ${
                    active
                      ? "rounded-lg border border-white bg-white px-6 py-3 text-sm font-medium text-black transition-all duration-200"
                      : isDark
                        ? "rounded-lg border border-white/10 px-6 py-3 text-sm font-medium text-zinc-300 transition-all duration-200 hover:border-white/30 hover:text-white"
                        : "rounded-lg border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-700 transition-all duration-200 hover:border-stone-500 hover:text-stone-950"
                  }`}
                  style={{ transitionDelay: `${index * 35}ms` }}
                >
                  {copy.tags[tag]}
                </Link>
              );
            })}
          </div>

          <div className="mt-6">
            <label className="block">
              <span className="sr-only">{copy.searchLabel}</span>
              <div className={isDark ? "flex items-center gap-3 rounded-2xl border border-white/10 bg-zinc-950/80 px-4 py-3 text-zinc-400 focus-within:border-white/25 focus-within:text-white" : "flex items-center gap-3 rounded-2xl border border-stone-300 bg-white px-4 py-3 text-stone-500 focus-within:border-stone-500 focus-within:text-stone-900"}>
                <SearchIcon />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder={copy.searchPlaceholder}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-current"
                  autoComplete="off"
                  spellCheck={false}
                />
                <span className="shrink-0 text-xs">
                  {totalTracks || filteredTracks.length} {copy.searchResults}
                </span>
              </div>
            </label>
          </div>

          {configErrorMessage || errorMessage ? (
            <div className={isDark ? "mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-200" : "mt-6 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-sm text-red-700"}>
              {configErrorMessage ?? errorMessage}
            </div>
          ) : null}

          <div className={`mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 ${selectedTag !== "all" ? "transition-opacity duration-200" : ""}`}>
            {filteredTracks.map((track, trackIndex) => {
              const active = currentTrackId === track.id;
              const playing = active && isPlaying;

              return (
                <article
                  key={track.slug}
                  className={isDark
                    ? "group overflow-hidden rounded-[1.5rem] border border-white/10 bg-zinc-950/90 transition-all duration-500 hover:-translate-y-1.5 hover:border-white/30 hover:shadow-[0_24px_70px_rgba(0,0,0,0.34)]"
                    : "group overflow-hidden rounded-[1.5rem] border border-stone-200 bg-white transition-all duration-500 hover:-translate-y-1.5 hover:border-stone-400 hover:shadow-[0_24px_70px_rgba(28,25,23,0.12)]"}
                  style={{ animation: `rg-card-rise 560ms cubic-bezier(0.22,1,0.36,1) ${Math.min(trackIndex * 45, 280)}ms both` }}
                >
                  <Link href={getTrackHref(track)} className="relative block aspect-[4/3]" aria-label={track.title}>
                    <div className="absolute inset-0">
                      <ImageWithFallback
                        src={track.cover_url.cropped_image || track.cover_url.medium}
                        alt={track.title}
                        width={520}
                        height={390}
                        className="h-full w-full object-cover transition-all duration-700 group-hover:scale-[1.08]"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/35 to-black/10 transition-opacity duration-500 group-hover:opacity-90" />
                    <div className="absolute left-4 top-4">
                      <span className="inline-flex w-fit rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white shadow-[0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur-sm transition-transform duration-500 group-hover:-translate-y-0.5">
                        {track.tags[0] ?? getTrackSourceLabel(track, locale)}
                      </span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <div className="flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <p className="line-clamp-1 text-lg font-bold tracking-tight text-white transition-transform duration-500 group-hover:-translate-y-0.5">{track.title}</p>
                          <p className="mt-1 text-sm text-zinc-300">{track.user.username}</p>
                        </div>
                        <span className="inline-flex w-fit shrink-0 rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm">
                          {getTrackSourceLabel(track, locale)}
                        </span>
                      </div>
                    </div>
                  </Link>

                  <div className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      {track.user.country ? (
                        <span className={isDark ? "text-[11px] text-zinc-500" : "text-[11px] text-stone-400"}>
                          {track.user.country}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={getTrackHref(track)}
                        className={isDark ? "inline-flex items-center justify-center rounded-full border border-white/15 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-200 transition hover:border-white/30 hover:text-white" : "inline-flex items-center justify-center rounded-full border border-stone-300 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-700 transition hover:border-stone-500 hover:text-stone-950"}
                      >
                        {openLabel}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleTrack(track)}
                        className={`inline-flex items-center justify-center gap-2 rounded-full px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] transition-all duration-300 ${
                          playing
                            ? "bg-brand-600 text-white shadow-[0_0_24px_rgba(236,72,153,0.32)]"
                            : isDark
                              ? "border border-white/15 text-white hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/5"
                              : "border border-stone-300 text-stone-950 hover:-translate-y-0.5 hover:border-stone-500 hover:bg-stone-100"
                        }`}
                        aria-label={playing ? (locale === "fr" ? "Mettre en pause" : "Pause") : (locale === "fr" ? "Lire dans le player" : "Play in player")}
                      >
                        {playing ? <PauseIcon /> : <PlayIcon />}
                        <span>{playing ? pauseLabel : playLabel}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {isLoading ? (
            <div className={isDark ? "mt-6 rounded-2xl border border-dashed border-white/10 bg-zinc-950/60 px-5 py-8 text-sm text-zinc-400" : "mt-6 rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-8 text-sm text-stone-600"}>
              {locale === "fr" ? "Chargement des titres..." : "Loading tracks..."}
            </div>
          ) : null}

          {!isLoading && !errorMessage && tracks.length === 0 ? (
            <div className={isDark ? "mt-6 rounded-2xl border border-dashed border-white/10 bg-zinc-950/60 px-5 py-8 text-sm text-zinc-400" : "mt-6 rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-8 text-sm text-stone-600"}>
              {locale === "fr" ? "Aucun titre disponible pour le moment." : "No tracks available yet."}
            </div>
          ) : null}

          {!isLoading && !errorMessage && tracks.length > 0 && filteredTracks.length === 0 ? (
            <div className={isDark ? "mt-6 rounded-2xl border border-dashed border-white/10 bg-zinc-950/60 px-5 py-8 text-sm text-zinc-400" : "mt-6 rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-8 text-sm text-stone-600"}>
              {copy.noSearchResults}
            </div>
          ) : null}

          {!configErrorMessage && !errorMessage && totalPages > 1 ? (
            <div className="mt-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className={isDark ? "text-sm text-zinc-400" : "text-sm text-stone-500"}>
                {copy.page} {currentPage} / {totalPages}
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={isLoading || currentPage <= 1}
                  onClick={() => setCurrentPage((value) => Math.max(1, value - 1))}
                  className={isDark ? "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40" : "rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-900 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"}
                >
                  {copy.previous}
                </button>
                <button
                  type="button"
                  disabled={isLoading || currentPage >= totalPages}
                  onClick={() => setCurrentPage((value) => Math.min(totalPages, value + 1))}
                  className={isDark ? "rounded-full bg-white px-4 py-2 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-40" : "rounded-full bg-stone-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40"}
                >
                  {copy.next}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {featuredArtists.length > 0 ? (
        <FeaturedArtistsSection artists={featuredArtists} />
      ) : null}

      {featuredAlbums.length > 0 ? (
        <CuratedPlaylistsSection
          data={featuredAlbums}
          title={copy.featuredAlbumsTitle}
          subtitle={copy.featuredAlbumsSubtitle}
        />
      ) : null}

      {curatedPlaylists.length > 0 ? (
        <CuratedPlaylistsSection
          data={curatedPlaylists}
          title={copy.curatedTitle}
          subtitle={copy.curatedSubtitle}
        />
      ) : null}

      <section className={isDark ? "bg-white/5 px-4 py-12 sm:px-8 md:py-24" : "bg-stone-200/60 px-4 py-12 sm:px-8 md:py-24"}>
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <h2 className="text-3xl font-black tracking-tighter md:text-4xl">{copy.labelsTitle}</h2>
            <p className={isDark ? "mt-3 text-zinc-400" : "mt-3 text-stone-600"}>{copy.labelsSubtitle}</p>
          </div>

          {configErrorMessage || discoverErrorMessage ? (
            <div className={isDark ? "mb-8 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-200" : "mb-8 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-sm text-red-700"}>
              {configErrorMessage ?? discoverErrorMessage}
            </div>
          ) : null}

          {isDiscoverLoading ? (
            <div className={isDark ? "mb-8 rounded-2xl border border-dashed border-white/10 bg-zinc-950/60 px-5 py-8 text-sm text-zinc-400" : "mb-8 rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-8 text-sm text-stone-600"}>
              {locale === "fr" ? "Chargement des sections editoriales..." : "Loading editorial sections..."}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:grid-cols-6">
            {featuredLabels.map((label) => (
              <Link
                key={label.id}
                href={`/artists/${label.username}`}
                className="block transition-transform duration-300 hover:scale-[1.03]"
              >
                <div className={isDark ? "overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/80" : "overflow-hidden rounded-2xl border border-stone-300 bg-white"}>
                  <ImageWithFallback
                    src={label.image}
                    alt={label.title}
                    width={320}
                    height={320}
                    className="aspect-square w-full object-cover"
                  />
                  <div className="p-4">
                    <h3 className="truncate text-sm font-semibold">{label.title}</h3>
                    <p className={isDark ? "mt-1 text-xs text-zinc-500" : "mt-1 text-xs text-stone-500"}>@{label.username}</p>
                    {label.city ? (
                      <p className={isDark ? "mt-1 text-xs text-zinc-500" : "mt-1 text-xs text-stone-500"}>{label.city}</p>
                    ) : null}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {!isDiscoverLoading && !discoverErrorMessage && featuredLabels.length === 0 ? (
            <div className={isDark ? "mt-8 rounded-2xl border border-dashed border-white/10 bg-zinc-950/60 px-5 py-8 text-sm text-zinc-400" : "mt-8 rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-8 text-sm text-stone-600"}>
              {locale === "fr" ? "Aucun label editorial disponible pour le moment." : "No editorial labels available yet."}
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
