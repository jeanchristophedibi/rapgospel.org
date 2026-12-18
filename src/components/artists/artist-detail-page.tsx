"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { platformMark } from "@/components/artists/platform-links-block";
import { usePlayer } from "@/components/player/player-provider";
import { BackLink } from "@/components/ui/back-link";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { toggleArtistFollow } from "@/lib/api/social-dashboard";
import { getPublicArtistsApiBaseUrl, mapArtistDetail, mapArtistListItem, type ArtistDetailItem, type ArtistListItem } from "@/lib/api/artists";
import { listenerFetch } from "@/lib/api-base-url";
import type { Track } from "@/data/home-data";

export function ArtistDetailPage({ username }: { username: string }) {
  const { user } = useAuth();
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const [artist, setArtist] = useState<ArtistDetailItem | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isSubmittingFollow, setIsSubmittingFollow] = useState(false);
  const [followError, setFollowError] = useState("");
  const [showAllTracks, setShowAllTracks] = useState(false);
  const [related, setRelated] = useState<ArtistListItem[]>([]);
  const { currentTrackId, isPlaying, playTrackList, togglePlayback } = usePlayer();

  const copy = locale === "fr"
    ? {
        back: "Retour aux artistes",
        tracks: "Titres",
        followers: "Followers",
        eps: "EP",
        albums: "Albums",
        profile: "Profil",
        active: "Actif",
        about: "À propos",
        verified: "Artiste vérifié",
        listen: "Écouter",
        play: "Lire",
        pause: "Pause",
        trackWord: "titre",
        tracksWord: "titres",
        albumWord: "album",
        albumsWord: "albums",
        showAll: "Voir tous les titres",
        showLess: "Voir moins",
        related: "Dans le même esprit",
        browseTracks: "Voir tous les titres",
        follow: "Suivre",
        following: "Suivi",
        relatedPlaylists: "Playlists liées",
        events: "Événements",
        releases: "Sorties",
        loading: "Chargement de l'artiste...",
        failed: "Impossible de charger cet artiste.",
        noTracks: "Aucun titre disponible.",
        noPlaylists: "Aucune playlist disponible.",
        noEvents: "Aucun événement disponible.",
        noReleases: "Aucune sortie disponible.",
        beatstoreLabel: "Beatstore",
        beatstoreTitle: "Besoin de licences ou de services producer ?",
        beatstoreBody: "Le beatmaking et la vente de beats sont maintenant gérés sur l'application dédiée pour ne pas melanger écoute et licensing.",
        beatstoreCta: "Ouvrir le beatstore",
        links: "Liens",
        noLinks: "Aucun lien officiel disponible.",
        visit: "Visiter",
        bibliography: "Bibliographie",
        bioSource: "Source bio",
        importStatus: "Import",
      }
    : {
        back: "Back to artists",
        tracks: "Tracks",
        followers: "Followers",
        eps: "EP",
        albums: "Albums",
        profile: "Profile",
        active: "Active",
        about: "About",
        verified: "Verified artist",
        listen: "Play",
        play: "Play",
        pause: "Pause",
        trackWord: "track",
        tracksWord: "tracks",
        albumWord: "album",
        albumsWord: "albums",
        showAll: "Show all tracks",
        showLess: "Show less",
        related: "Similar artists",
        browseTracks: "Browse all tracks",
        follow: "Follow",
        following: "Following",
        relatedPlaylists: "Related playlists",
        events: "Events",
        releases: "Releases",
        loading: "Loading artist...",
        failed: "Unable to load this artist.",
        noTracks: "No tracks available.",
        noPlaylists: "No playlists available.",
        noEvents: "No events available.",
        noReleases: "No releases available.",
        beatstoreLabel: "Beatstore",
        beatstoreTitle: "Need beat licenses or producer services?",
        beatstoreBody: "Beatmaking and beat sales now live in the dedicated app so listening and licensing stay separate.",
        beatstoreCta: "Open beatstore",
        links: "Links",
        noLinks: "No official links available.",
        visit: "Visit",
        bibliography: "Bibliography",
        bioSource: "Bio source",
        importStatus: "Import",
      };

  const dateLocale = locale === "fr" ? "fr-FR" : "en-US";

  useEffect(() => {
    const apiBaseUrl = getPublicArtistsApiBaseUrl();
    if (!apiBaseUrl) {
      setErrorMessage("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setErrorMessage(null);

    listenerFetch(`${apiBaseUrl}/artists/${username}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(response.status === 404 ? "Artist not found." : `Unable to load artist (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        setArtist(mapArtistDetail(payload));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setArtist(null);
        setErrorMessage(error instanceof Error ? error.message : copy.failed);
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [username, copy.failed]);

  useEffect(() => {
    const apiBaseUrl = getPublicArtistsApiBaseUrl();
    if (!apiBaseUrl) return;
    const controller = new AbortController();
    listenerFetch(`${apiBaseUrl}/artists?per_page=12`, { headers: { Accept: "application/json" }, signal: controller.signal })
      .then((response) => (response.ok ? (response.json() as Promise<Record<string, unknown>>) : null))
      .then((payload) => {
        const raw = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload?.artists) ? payload.artists : [];
        setRelated(raw.map(mapArtistListItem).filter((item) => item.username !== username).slice(0, 4));
      })
      .catch(() => {});
    return () => controller.abort();
  }, [username]);

  if (!artist) {
    return (
      <main className={isDark ? "min-h-screen bg-black text-white pb-24" : "min-h-screen bg-stone-100 text-stone-950 pb-24"}>
        <NavbarSection />
        <section className="px-4 py-10 sm:px-8">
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

  const isOwnProfile = user
    ? user.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_") === artist.username.toLowerCase()
    : false;

  const handleToggleFollow = async () => {
    if (!artist || !user || isOwnProfile) {
      return;
    }

    try {
      setIsSubmittingFollow(true);
      setFollowError("");
      const payload = await toggleArtistFollow(artist.username, !isFollowing);
      setIsFollowing(payload.following);
      setArtist((current) => current ? { ...current, followers_count: payload.followers_count } : current);
    } catch (error) {
      setFollowError(error instanceof Error ? error.message : "Unable to update follow.");
    } finally {
      setIsSubmittingFollow(false);
    }
  };

  const name = artist.full_name || artist.username;
  const eps = artist.releases.filter((r) => r.kind === "ep").length;
  const albums = artist.releases.filter((r) => r.kind === "album").length;
  const shownTracks = showAllTracks ? artist.tracks : artist.tracks.slice(0, 5);
  const isArtistPlaying = isPlaying && artist.tracks.some((track) => track.id === currentTrackId);
  const muted = isDark ? "text-zinc-400" : "text-stone-600";
  const line = isDark ? "border-white/10" : "border-stone-200";
  const card = isDark ? "rounded-2xl bg-zinc-900/70 p-5" : "rounded-2xl border border-stone-200 bg-white p-5";
  const stats = [
    `${artist.tracks_count} ${artist.tracks_count > 1 ? copy.tracksWord : copy.trackWord}`,
    eps ? `${eps} EP` : "",
    albums ? `${albums} ${albums > 1 ? copy.albumsWord : copy.albumWord}` : "",
  ].filter(Boolean).join(" · ");

  const playFrom = (trackId?: Track["id"]) => {
    if (trackId !== undefined && trackId === currentTrackId) {
      togglePlayback();
      return;
    }
    if (trackId === undefined && isArtistPlaying) {
      togglePlayback();
      return;
    }
    playTrackList(artist.tracks, trackId);
  };

  const releaseLabel = (kind?: string) => (kind === "ep" ? "EP" : kind === "album" ? "Album" : kind === "single" ? "Single" : kind ?? "");

  return (
    <main className={isDark ? "min-h-screen bg-[#141414] text-white pb-24" : "min-h-screen bg-stone-100 text-stone-950 pb-24"}>
      <NavbarSection />

      <section className="relative isolate flex min-h-[20rem] items-end overflow-hidden sm:min-h-[26rem] lg:min-h-[30rem]">
        <ImageWithFallback src={artist.avatar_url.large} alt="" width={1400} height={900} priority className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_30%]" />
        <div className={isDark ? "absolute inset-0 -z-10 bg-gradient-to-b from-black/10 via-black/35 to-[#141414]" : "absolute inset-0 -z-10 bg-gradient-to-b from-black/5 via-black/25 to-stone-100"} />
        <div className="mx-auto w-full max-w-6xl px-4 pb-5 sm:px-8">
          <BackLink href="/artists" label={copy.back} isDark />
          <p className="mt-10 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-white/85 sm:mt-16">
            {artist.badge === "established" ? <VerifiedBadge label={copy.verified} /> : null}
            {[artist.badge === "established" ? copy.verified : "", artist.city].filter(Boolean).join(" · ")}
          </p>
          <h1 className={`mt-2 text-6xl leading-[0.9] sm:text-8xl lg:text-9xl ${isDark ? "text-white" : "text-stone-950"}`}>{name}</h1>
        </div>
      </section>

      <section className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4 sm:gap-4 sm:px-8">
        <button
          type="button"
          onClick={() => playFrom()}
          disabled={artist.tracks.length === 0}
          aria-label={isArtistPlaying ? copy.pause : `${copy.listen} ${name}`}
          className="grid h-16 w-16 place-items-center rounded-full bg-brand-500 text-[#0f1a00] shadow-[0_12px_32px_rgba(164,238,34,0.25)] transition hover:scale-105 active:scale-95 disabled:opacity-40"
        >
          {isArtistPlaying ? <PauseIcon /> : <PlayIcon className="ml-1 h-6 w-6" />}
        </button>
        {artist.platform_links.map((link) => (
          <a
            key={`${link.platform}-${link.url}`}
            href={link.url}
            target="_blank"
            rel="noreferrer"
            aria-label={link.label}
            title={link.label}
            className={`grid h-11 w-11 place-items-center rounded-full border font-mono text-[11px] font-semibold transition ${isDark ? "border-white/15 hover:border-white/40" : "border-stone-300 hover:border-stone-600"}`}
          >
            {platformMark(link.platform)}
          </a>
        ))}
        {user && !isOwnProfile ? (
          <button
            type="button"
            onClick={() => void handleToggleFollow()}
            disabled={isSubmittingFollow}
            className={`min-h-11 rounded-full border px-5 text-sm font-semibold transition disabled:opacity-50 ${isDark ? "border-white/15 hover:border-white/40" : "border-stone-300 hover:border-stone-600"}`}
          >
            {isFollowing ? copy.following : copy.follow}
          </button>
        ) : null}
        <span className={`font-mono text-xs uppercase tracking-[0.12em] ${muted}`}>{stats}</span>
        {followError ? <p className="w-full text-xs text-red-400">{followError}</p> : null}
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 pb-12 pt-4 sm:px-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14">
        <div className="min-w-0">
          <h2 className="text-3xl sm:text-4xl">{copy.tracks}</h2>
          {artist.tracks.length > 0 ? (
            <ol className="mt-4">
              {shownTracks.map((track, index) => {
                const active = track.id === currentTrackId;
                return (
                  <li key={track.id} className={`border-b ${line}`}>
                    <button
                      type="button"
                      onClick={() => playFrom(track.id)}
                      className={`grid w-full grid-cols-[1.75rem_3rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-2 py-2.5 text-left transition ${isDark ? "hover:bg-white/5" : "hover:bg-stone-200/60"}`}
                    >
                      <span className={`font-mono text-sm tabular-nums ${active ? "text-brand-500" : muted}`}>
                        {active && isPlaying ? <Bars /> : index + 1}
                      </span>
                      <ImageWithFallback src={track.cover_url.small} alt="" width={48} height={48} className="h-12 w-12 rounded-lg object-cover" />
                      <span className="min-w-0">
                        <span className={`block truncate font-semibold ${active ? "text-brand-500" : ""}`}>{track.title}</span>
                        <span className={`block truncate text-sm ${muted}`}>{track.user.full_name || track.user.name || name}</span>
                      </span>
                      <span className={`font-mono text-[11px] uppercase ${muted}`}>{active && isPlaying ? copy.pause : copy.play}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className={`mt-4 text-sm ${muted}`}>{copy.noTracks}</p>
          )}
          {artist.tracks.length > 5 ? (
            <button type="button" onClick={() => setShowAllTracks((v) => !v)} className={`mt-4 min-h-11 text-sm font-semibold underline-offset-4 hover:underline ${muted}`}>
              {showAllTracks ? copy.showLess : `${copy.showAll} (${artist.tracks.length})`}
            </button>
          ) : null}

          <h2 className="mt-12 text-3xl sm:text-4xl">{copy.releases}</h2>
          {artist.releases.length > 0 ? (
            <div className="mt-4 grid snap-x snap-mandatory auto-cols-[minmax(9.5rem,1fr)] grid-flow-col gap-4 overflow-x-auto pb-2" tabIndex={0} aria-label={copy.releases}>
              {artist.releases.map((release) => (
                <Link key={release.id} href={`/releases/${release.slug}`} className="group min-w-0 snap-start">
                  <ImageWithFallback src={release.cover_url.medium} alt="" width={320} height={320} className="aspect-square w-full rounded-xl object-cover transition duration-300 group-hover:scale-[1.02]" />
                  <p className="mt-2 truncate text-sm font-semibold">{release.title}</p>
                  <p className={`text-xs ${muted}`}>{[releaseLabel(release.kind), release.release_date?.slice(0, 4)].filter(Boolean).join(" · ")}</p>
                </Link>
              ))}
            </div>
          ) : (
            <p className={`mt-4 text-sm ${muted}`}>{copy.noReleases}</p>
          )}
        </div>

        <aside className="min-w-0 space-y-4">
          {artist.bio ? (
            <div className={card}>
              <p className={`font-mono text-xs uppercase tracking-[0.14em] ${muted}`}>{copy.about}</p>
              <p className="mt-3 leading-7">{artist.bio}</p>
              {artist.bibliography ? <p className="mt-3 whitespace-pre-line leading-7">{artist.bibliography}</p> : null}
              {artist.bio_source_url ? (
                <a href={artist.bio_source_url} target="_blank" rel="noreferrer" className={`mt-3 inline-flex text-sm underline-offset-4 hover:underline ${muted}`}>{copy.bioSource}</a>
              ) : null}
            </div>
          ) : null}

          {artist.playlists.length > 0 ? (
            <div className={card}>
              <p className={`font-mono text-xs uppercase tracking-[0.14em] ${muted}`}>{copy.relatedPlaylists}</p>
              <div className="mt-3 space-y-2">
                {artist.playlists.map((playlist) => (
                  <Link key={playlist.id} href={`/playlists/${playlist.slug}`} className="flex min-h-11 items-center gap-3">
                    <ImageWithFallback src={playlist.cover_url.small} alt="" width={44} height={44} className="h-11 w-11 rounded-lg object-cover" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{playlist.title}</span>
                      <span className={`block text-xs ${muted}`}>{playlist.tracks_count} {copy.tracksWord}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {related.length > 0 ? (
            <div className={card}>
              <p className={`font-mono text-xs uppercase tracking-[0.14em] ${muted}`}>{copy.related}</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {related.map((other) => (
                  <Link key={other.username} href={`/artists/${other.username}`} className="flex min-h-11 min-w-0 items-center gap-3">
                    <ImageWithFallback src={other.avatar_url.small} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full object-cover" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{other.full_name || other.username}</span>
                      {other.city ? <span className={`block truncate text-xs ${muted}`}>{other.city}</span> : null}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </section>

      <FooterSection />
    </main>
  );
}

function VerifiedBadge({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" role="img" aria-label={label}>
      <path fill="#A4EE22" d="M12 1.5l2.6 1.9 3.2-.2.9 3.1 2.6 1.9-1 3 1 3-2.6 1.9-.9 3.1-3.2-.2L12 22.5l-2.6-1.9-3.2.2-.9-3.1-2.6-1.9 1-3-1-3 2.6-1.9.9-3.1 3.2.2z" />
      <path fill="none" stroke="#141414" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M8 12.3l2.6 2.6L16.2 9.3" />
    </svg>
  );
}

function PlayIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l12-7.5z" /></svg>;
}

function PauseIcon() {
  return <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true"><path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>;
}

function Bars() {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      <span className="w-[3px] animate-[rg-eq_0.9s_ease-in-out_infinite] bg-brand-500" style={{ height: "60%" }} />
      <span className="w-[3px] animate-[rg-eq_0.9s_ease-in-out_infinite_0.2s] bg-brand-500" style={{ height: "100%" }} />
      <span className="w-[3px] animate-[rg-eq_0.9s_ease-in-out_infinite_0.4s] bg-brand-500" style={{ height: "40%" }} />
    </span>
  );
}
