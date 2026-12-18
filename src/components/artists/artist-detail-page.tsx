"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { PlatformLinksBlock } from "@/components/artists/platform-links-block";
import { BackLink } from "@/components/ui/back-link";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { toggleArtistFollow } from "@/lib/api/social-dashboard";
import { getPublicArtistsApiBaseUrl, mapArtistDetail, type ArtistDetailItem } from "@/lib/api/artists";
import { getTrackActionLabel, getTrackSourceLabel } from "@/lib/track-playback";
import { listenerFetch } from "@/lib/api-base-url";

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

  const copy = locale === "fr"
    ? {
        back: "Retour aux artistes",
        tracks: "Titres",
        followers: "Followers",
        profile: "Profil",
        active: "Actif",
        about: "A propos",
        browseTracks: "Voir tous les titres",
        follow: "Suivre",
        following: "Suivi",
        relatedPlaylists: "Playlists liees",
        events: "Evenements",
        releases: "Sorties",
        loading: "Chargement de l'artiste...",
        failed: "Impossible de charger cet artiste.",
        noTracks: "Aucun titre disponible.",
        noPlaylists: "Aucune playlist disponible.",
        noEvents: "Aucun evenement disponible.",
        noReleases: "Aucune sortie disponible.",
        beatstoreLabel: "Beatstore",
        beatstoreTitle: "Besoin de licences ou de services producer ?",
        beatstoreBody: "Le beatmaking et la vente de beats sont maintenant geres sur l'application dediee pour ne pas melanger ecoute et licensing.",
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
        profile: "Profile",
        active: "Active",
        about: "About",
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

  return (
    <main className={isDark ? "min-h-screen bg-black text-white pb-24" : "min-h-screen bg-stone-100 text-stone-950 pb-24"}>
      <NavbarSection />

      <section className="px-4 py-6 sm:px-8 sm:py-10">
        <div className="mx-auto max-w-6xl">
          <BackLink href="/artists" label={copy.back} isDark={isDark} />

          <div className="mt-5 grid gap-5 lg:mt-8 lg:gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-5 sm:space-y-8">
              <section className={isDark ? "animate-[rg-card-rise_760ms_ease-out_both] overflow-hidden rounded-[1.5rem] border border-white/10 bg-zinc-950/85 sm:rounded-[2rem]" : "animate-[rg-card-rise_760ms_ease-out_both] overflow-hidden rounded-[1.5rem] border border-stone-300 bg-white sm:rounded-[2rem]"}>
                <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:aspect-[16/7]">
                  <ImageWithFallback src={artist.avatar_url.large} alt={artist.username} width={1400} height={620} className="h-full w-full object-cover animate-[rg-hero-image-drift_7s_ease-in-out_infinite_alternate]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_34%)]" />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 md:p-8">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-300 sm:text-sm">{artist.city}</p>
                    <h1 className="mt-3 max-w-[14ch] text-2xl font-black leading-none tracking-tight text-white sm:max-w-none sm:text-4xl md:text-5xl animate-[rg-hero-copy-rise_720ms_ease-out_both]">{artist.full_name || artist.username}</h1>
                    <p className="mt-2 text-sm text-zinc-300 sm:text-base">@{artist.username}</p>
                    {artist.catalog_import_status ? (
                      <div className="mt-3">
                        <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                          {copy.importStatus}: {artist.catalog_import_status}
                        </span>
                      </div>
                    ) : null}
                    {followError ? <p className="mt-3 text-xs text-red-300">{followError}</p> : null}
                    {user && !isOwnProfile ? (
                      <button
                        type="button"
                        onClick={() => void handleToggleFollow()}
                        disabled={isSubmittingFollow}
                        className="mt-4 inline-flex w-full justify-center rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-50 sm:w-auto"
                      >
                        {isFollowing ? copy.following : copy.follow}
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-2 sm:gap-4 sm:p-6 md:grid-cols-3">
                  <div className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4 sm:p-5" : "rounded-2xl border border-stone-300 bg-stone-50 p-4 sm:p-5"}>
                    <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.tracks}</p>
                    <p className="mt-3 text-2xl font-black sm:text-3xl">{artist.tracks_count}</p>
                  </div>
                  <div className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4 sm:p-5" : "rounded-2xl border border-stone-300 bg-stone-50 p-4 sm:p-5"}>
                    <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.followers}</p>
                    <p className="mt-3 text-2xl font-black sm:text-3xl">{artist.followers_count.toLocaleString("en-US")}</p>
                  </div>
                  <div className={isDark ? "col-span-2 rounded-2xl border border-white/10 bg-black/35 p-4 sm:col-span-1 sm:p-5" : "col-span-2 rounded-2xl border border-stone-300 bg-stone-50 p-4 sm:col-span-1 sm:p-5"}>
                    <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.profile}</p>
                    <p className="mt-3 text-2xl font-black sm:text-3xl">{copy.active}</p>
                  </div>
                </div>
              </section>

              <section className={isDark ? "animate-[rg-card-rise_840ms_ease-out_both] rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5 sm:rounded-[2rem] sm:p-6" : "animate-[rg-card-rise_840ms_ease-out_both] rounded-[1.5rem] border border-stone-300 bg-white p-5 sm:rounded-[2rem] sm:p-6"}>
                <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.about}</p>
                <p className="mt-4 max-w-3xl text-base leading-8">{artist.bio}</p>
                {artist.bio_source_url ? (
                  <a
                    href={artist.bio_source_url}
                    target="_blank"
                    rel="noreferrer"
                    className={isDark ? "mt-4 inline-flex text-sm text-zinc-400 transition hover:text-white" : "mt-4 inline-flex text-sm text-stone-600 transition hover:text-stone-950"}
                  >
                    {copy.bioSource}
                  </a>
                ) : null}
              </section>

              {artist.bibliography ? (
                <section className={isDark ? "animate-[rg-card-rise_920ms_ease-out_both] rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5 sm:rounded-[2rem] sm:p-6" : "animate-[rg-card-rise_920ms_ease-out_both] rounded-[1.5rem] border border-stone-300 bg-white p-5 sm:rounded-[2rem] sm:p-6"}>
                  <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.bibliography}</p>
                  <p className="mt-4 max-w-3xl whitespace-pre-line text-base leading-8">{artist.bibliography}</p>
                </section>
              ) : null}

              <div className="lg:hidden">
                <PlatformLinksBlock
                  links={artist.platform_links}
                  title={copy.links}
                  emptyLabel={copy.noLinks}
                  visitLabel={copy.visit}
                  isDark={isDark}
                />
              </div>

              <section className={isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5 sm:rounded-[2rem] sm:p-6" : "rounded-[1.5rem] border border-stone-300 bg-white p-5 sm:rounded-[2rem] sm:p-6"}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <h2 className="text-2xl font-black tracking-tight">{copy.tracks}</h2>
                  <Link href="/tracks" className={isDark ? "text-sm text-zinc-400 transition hover:text-white" : "text-sm text-stone-600 transition hover:text-stone-950"}>
                    {copy.browseTracks}
                  </Link>
                </div>

                <div className="mt-6 space-y-3">
                  {artist.tracks.length > 0 ? artist.tracks.map((track) => (
                    <Link
                      key={track.id}
                      href={`/tracks/${track.slug}`}
                      className={isDark ? "flex flex-col items-start gap-3 rounded-2xl border border-white/10 bg-black/35 p-3 transition hover:border-white/20 sm:flex-row sm:items-center sm:gap-4 sm:p-4" : "flex flex-col items-start gap-3 rounded-2xl border border-stone-300 bg-stone-50 p-3 transition hover:border-stone-500 sm:flex-row sm:items-center sm:gap-4 sm:p-4"}
                    >
                      <ImageWithFallback src={track.cover_url.small} alt={track.title} width={64} height={64} className="h-16 w-16 rounded-xl object-cover sm:h-16 sm:w-16" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-base font-semibold">{track.title}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <p className={isDark ? "truncate text-sm text-zinc-400" : "truncate text-sm text-stone-600"}>@{track.user.username}</p>
                          <span className={isDark ? "rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-300" : "rounded-full border border-stone-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-600"}>
                            {getTrackSourceLabel(track, locale)}
                          </span>
                        </div>
                      </div>
                      <span className={isDark ? "mt-1 rounded-full border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-200 sm:mt-0" : "mt-1 rounded-full border border-stone-200 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-700 sm:mt-0"}>
                        {getTrackActionLabel(track, locale)}
                      </span>
                    </Link>
                  )) : (
                    <div className={isDark ? "rounded-2xl border border-dashed border-white/10 bg-black/35 p-4 text-sm text-zinc-400" : "rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-600"}>
                      {copy.noTracks}
                    </div>
                  )}
                </div>
              </section>
            </div>

            <aside className="space-y-5 sm:space-y-6">
              <section className={isDark ? "rounded-[1.5rem] border border-amber-400/20 bg-amber-400/10 p-5 sm:rounded-[2rem] sm:p-6" : "rounded-[1.5rem] border border-amber-300 bg-amber-50 p-5 sm:rounded-[2rem] sm:p-6"}>
                <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-amber-200/80" : "text-xs uppercase tracking-[0.18em] text-amber-700"}>{copy.beatstoreLabel}</p>
                <h3 className="mt-2 text-lg font-semibold">{copy.beatstoreTitle}</h3>
                <p className={isDark ? "mt-3 text-sm leading-7 text-zinc-300" : "mt-3 text-sm leading-7 text-stone-700"}>{copy.beatstoreBody}</p>
                <Link href="/beatstore" className={isDark ? "mt-4 inline-flex rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white hover:bg-white/5" : "mt-4 inline-flex rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-900 hover:bg-stone-100"}>
                  {copy.beatstoreCta}
                </Link>
              </section>

              <div className="hidden lg:block">
                <PlatformLinksBlock
                  links={artist.platform_links}
                  title={copy.links}
                  emptyLabel={copy.noLinks}
                  visitLabel={copy.visit}
                  isDark={isDark}
                  compact
                />
              </div>

              <section className={isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5 sm:rounded-[2rem] sm:p-6" : "rounded-[1.5rem] border border-stone-300 bg-white p-5 sm:rounded-[2rem] sm:p-6"}>
                <h3 className="text-lg font-semibold">{copy.relatedPlaylists}</h3>
                <div className="mt-4 space-y-3">
                  {artist.playlists.length > 0 ? artist.playlists.map((playlist) => (
                    <Link key={playlist.id} href={`/playlists/${playlist.slug}`} className={isDark ? "flex items-center gap-3 rounded-xl border border-white/10 bg-black/35 p-3 transition hover:border-white/20" : "flex items-center gap-3 rounded-xl border border-stone-300 bg-stone-50 p-3 transition hover:border-stone-500"}>
                      <ImageWithFallback src={playlist.cover_url.small} alt={playlist.title} width={52} height={52} className="h-13 w-13 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{playlist.title}</p>
                        <p className={isDark ? "truncate text-xs text-zinc-400" : "truncate text-xs text-stone-600"}>{playlist.tracks_count} {copy.tracks.toLowerCase()}</p>
                      </div>
                    </Link>
                  )) : (
                    <div className={isDark ? "rounded-xl border border-dashed border-white/10 bg-black/35 p-4 text-sm text-zinc-400" : "rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-600"}>
                      {copy.noPlaylists}
                    </div>
                  )}
                </div>
              </section>

              <section className={isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5 sm:rounded-[2rem] sm:p-6" : "rounded-[1.5rem] border border-stone-300 bg-white p-5 sm:rounded-[2rem] sm:p-6"}>
                <h3 className="text-lg font-semibold">{copy.events}</h3>
                <div className="mt-4 space-y-3">
                  {artist.events.length > 0 ? artist.events.map((event) => (
                    <Link key={event.id} href={`/events/${event.slug}`} className={isDark ? "block rounded-xl border border-white/10 bg-black/35 p-4 transition hover:border-white/20" : "block rounded-xl border border-stone-300 bg-stone-50 p-4 transition hover:border-stone-500"}>
                      <p className="text-sm font-semibold">{event.title}</p>
                      <p className={isDark ? "mt-2 text-xs text-zinc-400" : "mt-2 text-xs text-stone-600"}>
                        {new Date(event.event_start).toLocaleDateString(dateLocale, { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </Link>
                  )) : (
                    <div className={isDark ? "rounded-xl border border-dashed border-white/10 bg-black/35 p-4 text-sm text-zinc-400" : "rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-600"}>
                      {copy.noEvents}
                    </div>
                  )}
                </div>
              </section>

              <section className={isDark ? "rounded-[1.5rem] border border-white/10 bg-zinc-950/85 p-5 sm:rounded-[2rem] sm:p-6" : "rounded-[1.5rem] border border-stone-300 bg-white p-5 sm:rounded-[2rem] sm:p-6"}>
                <h3 className="text-lg font-semibold">{copy.releases}</h3>
                <div className="mt-4 space-y-3">
                  {artist.releases.length > 0 ? artist.releases.map((release) => (
                    <div key={release.id} className={isDark ? "rounded-xl border border-white/10 bg-black/35 p-4" : "rounded-xl border border-stone-300 bg-stone-50 p-4"}>
                      <p className="text-sm font-semibold">{release.title}</p>
                      <p className={isDark ? "mt-2 text-xs text-zinc-400" : "mt-2 text-xs text-stone-600"}>{release.user.username}</p>
                    </div>
                  )) : (
                    <div className={isDark ? "rounded-xl border border-dashed border-white/10 bg-black/35 p-4 text-sm text-zinc-400" : "rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-600"}>
                      {copy.noReleases}
                    </div>
                  )}
                </div>
              </section>
            </aside>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
