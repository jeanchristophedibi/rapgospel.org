"use client";

import { useEffect, useState, ViewTransition } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { CreditedTracks } from "@/components/artists/credited-tracks";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { BigPlayButton, CoverRail, MonoLabel, PlatformButtons, SectionTitle, StatusBox, TrackRows, VerifiedBadge, releaseKindLabel, useLecteurTheme, usePlayList } from "@/components/lecteur/lecteur";
import { BackLink } from "@/components/ui/back-link";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { toggleArtistFollow } from "@/lib/api/social-dashboard";
import { getPublicArtistsApiBaseUrl, mapArtistDetail, mapArtistListItem, type ArtistDetailItem, type ArtistListItem } from "@/lib/api/artists";
import { listenerFetch } from "@/lib/api-base-url";

/** `initialArtist` and `initialRelated` come from the server; without them the page loads them itself. */
export function ArtistDetailPage({ username, initialArtist, initialRelated }: { username: string; initialArtist?: ArtistDetailItem; initialRelated?: ArtistListItem[] }) {
  const { user } = useAuth();
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const [artist, setArtist] = useState<ArtistDetailItem | null>(initialArtist ?? null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(!initialArtist);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isSubmittingFollow, setIsSubmittingFollow] = useState(false);
  const [followError, setFollowError] = useState("");
  const [showAllTracks, setShowAllTracks] = useState(false);
  const [related, setRelated] = useState<ArtistListItem[]>(() => (initialRelated ?? []).filter((item) => item.username !== username).slice(0, 4));
  const { play, listPlaying } = usePlayList(artist?.tracks ?? []);
  const t = useLecteurTheme(isDark);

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
        members: "Membres",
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
        smartLinks: "Liens d'écoute",
        smartLinkHint: "Toutes les plateformes sur une page",
        smartLinkSoon: "Bientôt disponible · compte à rebours",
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
        members: "Members",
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
        smartLinks: "Listening links",
        smartLinkHint: "Every platform on one page",
        smartLinkSoon: "Coming soon · countdown",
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


  useEffect(() => {
    if (initialArtist) return;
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
  }, [username, copy.failed, initialArtist]);

  useEffect(() => {
    const apiBaseUrl = getPublicArtistsApiBaseUrl();
    if (!apiBaseUrl || initialRelated) return;
    const controller = new AbortController();
    listenerFetch(`${apiBaseUrl}/artists?per_page=12`, { headers: { Accept: "application/json" }, signal: controller.signal })
      .then((response) => (response.ok ? (response.json() as Promise<Record<string, unknown>>) : null))
      .then((payload) => {
        const raw = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload?.artists) ? payload.artists : [];
        setRelated(raw.map(mapArtistListItem).filter((item) => item.username !== username).slice(0, 4));
      })
      .catch(() => {});
    return () => controller.abort();
  }, [username, initialRelated]);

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
  const stats = [
    `${artist.tracks_count} ${artist.tracks_count > 1 ? copy.tracksWord : copy.trackWord}`,
    eps ? `${eps} EP` : "",
    albums ? `${albums} ${albums > 1 ? copy.albumsWord : copy.albumWord}` : "",
  ].filter(Boolean).join(" · ");

  return (
    <main className={t.page}>
      <NavbarSection />

      <ViewTransition name={`artist-${artist.username}`} share="rg-morph" default="none">
        <section className="relative isolate flex min-h-[20rem] items-end overflow-hidden sm:min-h-[26rem] lg:min-h-[30rem]">
          <ImageWithFallback src={artist.avatar_url.large} alt="" width={1400} height={900} sizes="100vw" preload fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover object-[50%_30%]" />
          <div className={isDark ? "absolute inset-0 -z-10 bg-gradient-to-b from-black/10 via-black/35 to-[#141414]" : "absolute inset-0 -z-10 bg-gradient-to-b from-black/5 via-black/25 to-stone-100"} />
          <div className="mx-auto w-full max-w-6xl px-4 pb-5 sm:px-8">
            <BackLink href="/artists" label={copy.back} isDark />
            <p className="mt-10 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-white/85 sm:mt-16">
              {artist.badge === "established" ? <VerifiedBadge label={copy.verified} /> : null}
              {[artist.badge === "established" ? copy.verified : "", [artist.city, artist.country].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}
            </p>
            <h1 className={`mt-2 rg-title-xl ${isDark ? "text-white" : "text-stone-950"}`}>{name}</h1>
          </div>
        </section>
      </ViewTransition>

      <section className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4 sm:gap-4 sm:px-8">
        <BigPlayButton playing={listPlaying} onClick={() => play()} disabled={artist.tracks.length === 0} label={listPlaying ? copy.pause : `${copy.listen} ${name}`} />
        <PlatformButtons links={artist.platform_links} isDark={isDark} />
        {user && !isOwnProfile ? (
          <button
            type="button"
            onClick={() => void handleToggleFollow()}
            disabled={isSubmittingFollow}
            className={`min-h-11 rounded-full border px-5 text-sm font-semibold transition disabled:opacity-50 ${t.ghost}`}
          >
            {isFollowing ? copy.following : copy.follow}
          </button>
        ) : null}
        <span className={`font-mono text-xs uppercase tracking-[0.12em] ${t.muted}`}>{stats}</span>
        {followError ? <p className="w-full text-xs text-red-400">{followError}</p> : null}
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 pb-12 pt-4 sm:px-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14">
        <div className="min-w-0">
          <SectionTitle>{copy.tracks}</SectionTitle>
          <div className="mt-4">
            {artist.tracks.length > 0 ? (
              <TrackRows tracks={shownTracks} queue={artist.tracks} isDark={isDark} labels={copy} subtitle={(track) => track.release_title || track.user.full_name || name} />
            ) : (
              <StatusBox isDark={isDark}>{copy.noTracks}</StatusBox>
            )}
          </div>
          {artist.tracks.length > 5 ? (
            <button type="button" onClick={() => setShowAllTracks((v) => !v)} className={`mt-4 min-h-11 text-sm font-semibold underline-offset-4 hover:underline ${t.muted}`}>
              {showAllTracks ? copy.showLess : `${copy.showAll} (${artist.tracks.length})`}
            </button>
          ) : null}

          <CreditedTracks tracks={artist.credited_tracks} title={locale === "fr" ? "Apparaît sur" : "Appears on"} isDark={isDark} labels={copy} />

          <SectionTitle className="mt-12">{copy.releases}</SectionTitle>
          <div className="mt-4">
            {artist.releases.length > 0 ? (
              <CoverRail
                isDark={isDark}
                label={copy.releases}
                items={artist.releases.map((release) => ({
                  key: String(release.id),
                  href: `/releases/${release.slug}`,
                  title: release.title,
                  subtitle: [releaseKindLabel(release.kind), release.release_date?.slice(0, 4)].filter(Boolean).join(" · "),
                  cover: release.cover_url.medium,
                }))}
              />
            ) : (
              <StatusBox isDark={isDark}>{copy.noReleases}</StatusBox>
            )}
          </div>
        </div>

        <aside className="min-w-0 space-y-4">
          {artist.bio ? (
            <div className={t.card}>
              <MonoLabel isDark={isDark}>{copy.about}</MonoLabel>
              <p className="mt-3 whitespace-pre-line leading-7">{artist.bio}</p>
              {artist.bibliography ? <p className="mt-3 whitespace-pre-line leading-7">{artist.bibliography}</p> : null}
              {artist.bio_source_url ? (
                <a href={artist.bio_source_url} target="_blank" rel="noreferrer" className={`mt-3 inline-flex text-sm underline-offset-4 hover:underline ${t.muted}`}>{copy.bioSource}</a>
              ) : null}
            </div>
          ) : null}

          {artist.members.length > 0 ? (
            <div className={t.card}>
              <MonoLabel isDark={isDark}>{copy.members}</MonoLabel>
              <ul className="mt-3 space-y-3">
                {artist.members.map((member, index) => (
                  <li key={index} className="break-words">
                    <span className="block text-sm font-semibold">{member.name}</span>
                    {member.role ? <span className={`block text-xs ${t.muted}`}>{member.role}</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {artist.smart_links.length > 0 ? (
            <div className={t.card}>
              <MonoLabel isDark={isDark}>{copy.smartLinks}</MonoLabel>
              <div className="mt-3 space-y-2">
                {artist.smart_links.map((link) => (
                  <a key={link.url} href={link.url} className="flex min-h-11 items-center gap-3">
                    {link.cover_url ? (
                      <ImageWithFallback src={link.cover_url} alt="" width={44} height={44} className="h-11 w-11 rounded-lg object-cover" />
                    ) : (
                      <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand-500 text-[#0f1a00]">
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.700l1-1" /></svg>
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{link.title}</span>
                      <span className={`block text-xs ${t.muted}`}>{link.upcoming ? copy.smartLinkSoon : copy.smartLinkHint}</span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          ) : null}

          {artist.playlists.length > 0 ? (
            <div className={t.card}>
              <MonoLabel isDark={isDark}>{copy.relatedPlaylists}</MonoLabel>
              <div className="mt-3 space-y-2">
                {artist.playlists.map((playlist) => (
                  <Link key={playlist.id} href={`/playlists/${playlist.slug}`} className="flex min-h-11 items-center gap-3">
                    <ImageWithFallback src={playlist.cover_url.small} alt="" width={44} height={44} className="h-11 w-11 rounded-lg object-cover" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{playlist.title}</span>
                      <span className={`block text-xs ${t.muted}`}>{playlist.tracks_count} {copy.tracksWord}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {related.length > 0 ? (
            <div className={t.card}>
              <MonoLabel isDark={isDark}>{copy.related}</MonoLabel>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {related.map((other) => (
                  <Link key={other.username} href={`/artists/${other.username}`} className="flex min-h-11 min-w-0 items-center gap-3">
                    <ImageWithFallback src={other.avatar_url.small} alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full object-cover" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{other.full_name || other.username}</span>
                      {other.city ? <span className={`block truncate text-xs ${t.muted}`}>{other.city}</span> : null}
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
