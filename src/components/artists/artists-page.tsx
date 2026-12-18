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
        empty: "Aucun artiste ne correspond a ce filtre.",
        recommendTitle: "Tu connais un artiste fort qui manque encore au catalogue ?",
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

  return (
    <main className={isDark ? "min-h-screen bg-black text-white pb-24" : "min-h-screen bg-stone-100 text-stone-950 pb-24"}>
      <NavbarSection />

      <section className="px-4 py-8 sm:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl animate-[rg-card-rise_720ms_ease-out_both]">
            <div className={isDark ? "mb-4 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.24em] text-zinc-400" : "mb-4 inline-flex rounded-full border border-stone-300 bg-white px-4 py-2 text-xs uppercase tracking-[0.24em] text-stone-500"}>
              {copy.pill}
            </div>
            <h1 className="text-3xl font-black tracking-tighter sm:text-5xl md:text-6xl">{copy.title}</h1>
            <p className={isDark ? "mt-4 max-w-2xl text-base text-zinc-400 md:text-lg" : "mt-4 max-w-2xl text-base text-stone-600 md:text-lg"}>
              {copy.description}
            </p>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center animate-[rg-card-rise_820ms_ease-out_both]">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.search}
              className={isDark ? "w-full rounded-2xl border border-white/10 bg-zinc-950 px-5 py-4 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-brand-500" : "w-full rounded-2xl border border-stone-300 bg-white px-5 py-4 text-sm text-stone-950 outline-none transition placeholder:text-stone-400 focus:border-brand-500"}
            />

            <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {(["all", "rising", "established"] as ArtistFilter[]).map((item) => {
                const active = filter === item;

                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    className={`shrink-0 ${active ? "rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white" : isDark ? "rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-zinc-300 transition hover:border-white/20 hover:text-white" : "rounded-full border border-stone-300 bg-white px-5 py-3 text-sm text-stone-700 transition hover:border-stone-500 hover:text-stone-950"}`}
                  >
                    {item === "all" ? copy.all : item === "rising" ? copy.rising : copy.established}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={isDark ? "mt-8 rounded-[1.75rem] border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))] p-6 md:p-8 animate-[rg-card-rise_900ms_ease-out_both]" : "mt-8 rounded-[1.75rem] border border-stone-200 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(245,245,244,0.92))] p-6 md:p-8 animate-[rg-card-rise_900ms_ease-out_both]"}>
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className={isDark ? "text-xs uppercase tracking-[0.22em] text-zinc-500" : "text-xs uppercase tracking-[0.22em] text-stone-500"}>{locale === "fr" ? "Proposition" : "Editorial input"}</p>
                <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">{copy.recommendTitle}</h2>
                <p className={isDark ? "mt-3 text-sm leading-7 text-zinc-300" : "mt-3 text-sm leading-7 text-stone-600"}>{copy.recommendBody}</p>
              </div>
              <Link href="/artists/recommend" className={isDark ? "inline-flex justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200" : "inline-flex justify-center rounded-full bg-stone-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"}>
                {copy.recommendCta}
              </Link>
            </div>
          </div>

          {errorMessage ? (
            <div className={isDark ? "mt-10 rounded-3xl border border-red-500/20 bg-red-500/10 px-6 py-8 text-sm text-red-200" : "mt-10 rounded-3xl border border-red-300 bg-red-50 px-6 py-8 text-sm text-red-700"}>
              {errorMessage}
            </div>
          ) : isLoading ? (
            <div className={isDark ? "mt-10 rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center text-zinc-400" : "mt-10 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center text-stone-600"}>
              {copy.loading}
            </div>
          ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {artists.map((artist, index) => (
              <article
                key={artist.id}
                className={isDark ? "overflow-hidden rounded-[1.75rem] border border-white/10 bg-zinc-950/85 transition-all duration-500 hover:-translate-y-2 hover:border-white/20 hover:shadow-[0_30px_65px_-40px_rgba(0,0,0,0.9)]" : "overflow-hidden rounded-[1.75rem] border border-stone-300 bg-white transition-all duration-500 hover:-translate-y-2 hover:border-stone-500 hover:shadow-[0_30px_65px_-40px_rgba(0,0,0,0.2)]"}
                style={{ animation: `rg-card-rise 760ms ease-out ${index * 70}ms both` }}
              >
                <Link href={`/artists/${artist.username}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <ImageWithFallback
                      src={artist.avatar_url.medium}
                      alt={artist.username}
                      width={720}
                      height={540}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.1]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_36%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <h2 className="flex items-center gap-2 text-2xl font-black tracking-tight transition-transform duration-500 group-hover:-translate-y-1">
                        <span className="min-w-0 truncate">{artist.full_name || artist.username}</span>
                        {artist.badge === "established" ? (
                          <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" role="img" aria-label={locale === "fr" ? "Artiste confirmé" : "Established artist"}>
                            <title>{locale === "fr" ? "Artiste confirmé" : "Established artist"}</title>
                            <path fill="#A4EE22" d="M12 1.5l2.6 1.9 3.2-.2.9 3.1 2.6 1.9-1 3 1 3-2.6 1.9-.9 3.1-3.2-.2L12 22.5l-2.6-1.9-3.2.2-.9-3.1-2.6-1.9 1-3-1-3 2.6-1.9.9-3.1 3.2.2z" />
                            <path fill="none" stroke="#141414" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M8 12.3l2.6 2.6L16.2 9.3" />
                          </svg>
                        ) : null}
                      </h2>
                      <p className="mt-1 text-sm text-zinc-300">{artist.username}</p>
                    </div>
                  </div>

                  <div className="grid gap-4 p-5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.tracks}</p>
                        <p className="mt-2 text-lg font-semibold">{artist.tracks_count}</p>
                      </div>
                      <div>
                        <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.city}</p>
                        <p className="mt-2 text-lg font-semibold">{artist.city}</p>
                      </div>
                    </div>

                    <div className={isDark ? "rounded-2xl border border-white/10 bg-black/35 p-4" : "rounded-2xl border border-stone-300 bg-stone-50 p-4"}>
                      <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>Bio</p>
                      <p className={isDark ? "mt-2 line-clamp-3 text-sm text-zinc-300" : "mt-2 line-clamp-3 text-sm text-stone-700"}>{artist.bio}</p>
                    </div>
                  </div>
                </Link>
                {user && user.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_") !== artist.username.toLowerCase() ? (
                  <div className="px-5 pb-5">
                    <button
                      type="button"
                      onClick={() => void handleToggleFollow(artist)}
                      disabled={pendingFollowUsername === artist.username}
                      className={isDark
                        ? "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-white/10 disabled:opacity-50"
                        : "w-full rounded-xl border border-stone-300 bg-stone-100 px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-stone-500 hover:bg-white disabled:opacity-50"}
                    >
                      {followingUsernames.includes(artist.username) ? copy.following : copy.follow}
                    </button>
                  </div>
                ) : null}
              </article>
            ))}
            {artists.length === 0 ? (
              <div className={isDark ? "rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center text-zinc-400" : "rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center text-stone-600"}>
                {copy.empty}
              </div>
            ) : null}
          </div>
          )}
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
