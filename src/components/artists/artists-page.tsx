"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ConstructionPage } from "@/components/system/construction-page";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { toggleArtistFollow } from "@/lib/api/social-dashboard";
import { getPublicArtistsApiBaseUrl, mapArtistListItem, type ArtistFilter, type ArtistListItem } from "@/lib/api/artists";
import { listenerFetch } from "@/lib/api-base-url";
import { isMaintenanceMessage, toUserFacingErrorMessage } from "@/lib/debug-mode";
import { mapArtistDetail } from "@/lib/api/artists";
import { usePlayer } from "@/components/player/player-provider";
import { PlayIcon, StatusBox, VerifiedBadge, useLecteurTheme } from "@/components/lecteur/lecteur";

export function ArtistsPage() {
  const { user } = useAuth();
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ArtistFilter>("all");
  const [artists, setArtists] = useState<ArtistListItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [followingUsernames, setFollowingUsernames] = useState<string[]>([]);
  const [pendingFollowUsername, setPendingFollowUsername] = useState<string | null>(null);
  const [loadingPlay, setLoadingPlay] = useState<string | null>(null);
  const { playTrackList } = usePlayer();
  const t = useLecteurTheme(isDark);

  const copy = locale === "fr"
    ? {
        pill: "Artistes de la communauté",
        title: "Artistes",
        description: "Parcourez les artistes qui façonnent le catalogue RapGospel, leur audience et les titres qui poussent actuellement la plateforme.",
        search: "Rechercher un artiste, un nom ou une ville",
        all: "Tout",
        rising: "Émergents",
        established: "Confirmés",
        tracks: "Titres",
        followers: "Followers",
        city: "Ville",
        follow: "Suivre",
        following: "Suivi",
        loading: "Chargement des artistes...",
        empty: "Aucun artiste ne correspond à ce filtre.",
        listen: "Écouter",
        verified: "Vérifiés",
        verifiedOne: "Artiste vérifié",
        count: "artistes",
        recommendTitle: "Tu connais un artiste rap gospel qui devrait être ici ?",
        recommendBody: "Propose-le à l'équipe éditoriale avec son contexte, ses meilleurs liens et pourquoi il mérite d'être mis en avant.",
        recommendCta: "Recommander un artiste",
      }
    : {
        pill: "Community Artists",
        title: "Artists",
        description: "Browse the artists shaping the RapGospel catalog, their audience, and the tracks currently pushing the platform forward.",
        search: "Search artists, names, or city",
        all: "All",
        rising: "Rising",
        established: "Established",
        tracks: "Tracks",
        followers: "Followers",
        city: "City",
        follow: "Follow",
        following: "Following",
        loading: "Loading artists...",
        empty: "No artists match this filter.",
        listen: "Play",
        verified: "Verified",
        verifiedOne: "Verified artist",
        count: "artists",
        recommendTitle: "Know a strong artist who is still missing from the catalog?",
        recommendBody: "Send them to the editorial team with context, best links, and why they deserve stronger discovery.",
        recommendCta: "Recommend an artist",
      };

  useEffect(() => {
    const apiBaseUrl = getPublicArtistsApiBaseUrl();
    if (!apiBaseUrl) {
      setErrorMessage("Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration.");
      setArtists([]);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const url = new URL(`${apiBaseUrl}/artists`);
    url.searchParams.set("per_page", "24");
    if (filter !== "all") {
      url.searchParams.set("badge", filter);
    }
    if (query.trim()) {
      url.searchParams.set("search", query.trim());
    }

    setIsLoading(true);
    setErrorMessage(null);

    listenerFetch(url.toString(), {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Unable to load artists (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const rawArtists = Array.isArray(payload.data)
          ? payload.data
          : Array.isArray(payload.artists)
            ? payload.artists
            : [];
        setArtists(rawArtists.map(mapArtistListItem));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setArtists([]);
        setErrorMessage(toUserFacingErrorMessage(error instanceof Error ? error.message : "Unable to reach artists endpoint.", locale));
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [filter, query]);

  const handleToggleFollow = async (artist: ArtistListItem) => {
    const viewerSlug = user?.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");

    if (!user || viewerSlug === artist.username.toLowerCase()) {
      return;
    }

    const nextFollow = !followingUsernames.includes(artist.username);

    try {
      setPendingFollowUsername(artist.username);
      const payload = await toggleArtistFollow(artist.username, nextFollow);
      setFollowingUsernames((current) =>
        payload.following
          ? [...current.filter((item) => item !== artist.username), artist.username]
          : current.filter((item) => item !== artist.username),
      );
      setArtists((current) =>
        current.map((item) =>
          item.username === artist.username ? { ...item, followers_count: payload.followers_count } : item,
        ),
      );
    } catch (error) {
      setErrorMessage(toUserFacingErrorMessage(error instanceof Error ? error.message : "Unable to update follow.", locale));
    } finally {
      setPendingFollowUsername(null);
    }
  };

  if (isMaintenanceMessage(errorMessage, locale)) {
    return (
      <ConstructionPage
        title={locale === "fr" ? "Artistes en construction" : "Artists under construction"}
        description={locale === "fr"
          ? "La page artistes ne reçoit pas encore un contenu exploitable depuis l'API. Elle bascule donc sur le même rendu site en construction."
          : "The artists page does not receive usable content from the API yet. It therefore falls back to the same under construction layout."}
        primaryHref="/"
        primaryLabel={locale === "fr" ? "Retour a l'accueil" : "Back home"}
        secondaryLabel={locale === "fr" ? "Recharger la page" : "Reload page"}
        onSecondaryClick={() => {
          window.location.reload();
        }}
      />
    );
  }

  const playArtist = async (artist: ArtistListItem) => {
    const apiBaseUrl = getPublicArtistsApiBaseUrl();
    if (!apiBaseUrl) return;
    setLoadingPlay(artist.username);
    try {
      const response = await listenerFetch(`${apiBaseUrl}/artists/${artist.username}`, { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`Unable to load artist (${response.status}).`);
      const detail = mapArtistDetail((await response.json()) as Record<string, unknown>);
      if (detail.tracks.length > 0) playTrackList(detail.tracks);
    } catch (error) {
      setErrorMessage(toUserFacingErrorMessage(error instanceof Error ? error.message : "Unable to load artist.", locale));
    } finally {
      setLoadingPlay(null);
    }
  };

  const filters: { value: ArtistFilter; label: string }[] = [
    { value: "all", label: copy.all },
    { value: "established", label: copy.verified },
    { value: "rising", label: copy.rising },
  ];

  return (
    <main className={t.page}>
      <NavbarSection />

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-8 md:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-6xl leading-[0.9] sm:text-8xl">{copy.title}</h1>
          {!isLoading ? <p className={`font-mono text-xs uppercase tracking-[0.12em] ${t.muted}`}>{artists.length} {copy.count}</p> : null}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={filter === item.value}
                className={`min-h-11 shrink-0 rounded-full border px-5 text-sm font-semibold transition ${filter === item.value ? t.pillOn : t.ghost}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.search}
            aria-label={copy.search}
            className={`min-h-11 w-full rounded-full border px-5 text-sm outline-none transition sm:ml-auto sm:max-w-xs ${isDark ? "border-white/10 bg-zinc-900/70 placeholder:text-zinc-500 focus:border-white/30" : "border-stone-300 bg-white placeholder:text-stone-400 focus:border-stone-500"}`}
          />
        </div>

        <div className="mt-8">
          {errorMessage ? (
            <StatusBox isDark={isDark} tone="error">{errorMessage}</StatusBox>
          ) : isLoading && artists.length === 0 ? (
            <StatusBox isDark={isDark}>{copy.loading}</StatusBox>
          ) : artists.length === 0 ? (
            <StatusBox isDark={isDark}>{copy.empty}</StatusBox>
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {artists.map((artist) => {
                const name = artist.full_name || artist.username;
                return (
                  <div key={artist.username} className="group relative min-w-0">
                    <Link href={`/artists/${artist.username}`} className="block">
                      <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-zinc-800">
                        <ImageWithFallback src={artist.avatar_url.large} alt="" width={480} height={600} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
                        <span className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/75" />
                        <span className="absolute bottom-3 left-3 right-16 block text-2xl font-black uppercase italic leading-[0.9] text-white [font-family:var(--font-archivo)] [font-stretch:112%] sm:text-3xl">{name}</span>
                      </span>
                      <span className={`mt-2 flex items-center gap-1.5 text-sm ${t.muted}`}>
                        {artist.badge === "established" ? <VerifiedBadge label={copy.verifiedOne} className="h-4 w-4" /> : null}
                        <span className="truncate">{[artist.city, artist.tracks_count ? `${artist.tracks_count} ${copy.tracks.toLowerCase()}` : ""].filter(Boolean).join(" · ")}</span>
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => void playArtist(artist)}
                      disabled={loadingPlay === artist.username}
                      aria-label={`${copy.listen} ${name}`}
                      className="absolute bottom-[2.4rem] right-3 grid h-11 w-11 place-items-center rounded-full bg-brand-500 text-[#0f1a00] shadow-lg transition hover:scale-105 active:scale-95 disabled:opacity-60"
                    >
                      <PlayIcon className="ml-0.5 h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={`mt-10 flex flex-wrap items-center justify-between gap-4 ${t.card}`}>
          <p className="font-semibold">{copy.recommendTitle}</p>
          <Link href="/artists/recommend" className={`inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-semibold transition ${t.ghost}`}>{copy.recommendCta}</Link>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
