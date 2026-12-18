"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FeaturedArtistsSection } from "@/components/sections/featured-artists-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ConstructionPage } from "@/components/system/construction-page";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { getPublicArtistsApiBaseUrl, mapArtistListItem } from "@/lib/api/artists";
import { getPublicPlaylistsApiBaseUrl, mapPlaylistListItem, type PlaylistKind, type PlaylistListItem } from "@/lib/api/playlists";
import { listenerFetch } from "@/lib/api-base-url";
import { isMaintenanceMessage, toUserFacingErrorMessage } from "@/lib/debug-mode";

function PlaylistIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
      <path d="M4 6h12" />
      <path d="M4 12h16" />
      <path d="M4 18h10" />
      <path d="M19 16v5l-3-2z" />
    </svg>
  );
}

export function PlaylistsPage() {
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const [selectedType, setSelectedType] = useState<PlaylistKind>("all");
  const [items, setItems] = useState<PlaylistListItem[]>([]);
  const [featuredArtists, setFeaturedArtists] = useState<ReturnType<typeof mapArtistListItem>[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const apiBaseUrl = getPublicPlaylistsApiBaseUrl();
  const configErrorMessage = !apiBaseUrl ? "Missing NEXT_PUBLIC_RAPGOSPEL_API_URL configuration." : null;

  const copy = locale === "fr"
    ? {
        title: "Playlists",
        description: "Playlists, albums, EP et demos regroupes dans une vue de decouverte inspiree de Rauversion.",
        empty: "Aucune collection disponible pour ce filtre.",
        loading: "Chargement des playlists...",
        by: "Par",
        tracks: "titres",
        browseArtists: "Artistes en avant",
        browseArtistsSubtitle: "Profils a suivre autour de ces collections",
        filters: {
          all: "Tout",
          playlist: "Playlists",
          album: "Albums",
          ep: "EPs",
          demo: "Demos",
        },
      }
    : {
        title: "Playlists",
        description: "Playlists, albums, EPs, and demos grouped inside a single Rauversion-inspired discovery view.",
        empty: "No playlists available for this filter.",
        loading: "Loading playlists...",
        by: "By",
        tracks: "tracks",
        browseArtists: "Featured Artists",
        browseArtistsSubtitle: "Profiles worth following around these collections",
        filters: {
          all: "All",
          playlist: "Playlists",
          album: "Albums",
          ep: "EPs",
          demo: "Demos",
        },
      };

  useEffect(() => {
    if (!apiBaseUrl) {
      return;
    }

    const controller = new AbortController();
    const url = new URL(`${apiBaseUrl}/playlists`);
    url.searchParams.set("per_page", "24");
    if (selectedType !== "all") {
      url.searchParams.set("kind", selectedType);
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
          throw new Error(`Unable to load playlists (${response.status}).`);
        }

        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => {
        const rawItems = Array.isArray(payload.data)
          ? payload.data
          : Array.isArray(payload.playlists)
            ? payload.playlists
            : [];
        setItems(rawItems.map(mapPlaylistListItem));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setItems([]);
        setErrorMessage(toUserFacingErrorMessage(error instanceof Error ? error.message : "Unable to reach playlists endpoint.", locale));
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [apiBaseUrl, selectedType, locale]);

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

  if (isMaintenanceMessage(configErrorMessage ?? errorMessage, locale)) {
    return (
      <ConstructionPage
        title={locale === "fr" ? "Playlists en construction" : "Playlists under construction"}
        description={locale === "fr"
          ? "La page playlists ne reçoit pas encore un contenu exploitable depuis l'API. Elle bascule donc sur le même rendu site en construction."
          : "The playlists page does not receive usable content from the API yet. It therefore falls back to the same under construction layout."}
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

      <section className="px-4 py-12 sm:px-8 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <div className={isDark ? "mb-4 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.24em] text-zinc-400" : "mb-4 inline-flex rounded-full border border-stone-300 bg-white px-4 py-2 text-xs uppercase tracking-[0.24em] text-stone-500"}>
              Editorial Collections
            </div>
            <h1 className="text-4xl font-black tracking-tighter md:text-6xl">{copy.title}</h1>
            <p className={isDark ? "mt-4 max-w-2xl text-base text-zinc-400 md:text-lg" : "mt-4 max-w-2xl text-base text-stone-600 md:text-lg"}>
              {copy.description}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {(Object.keys(copy.filters) as PlaylistKind[]).map((type, index) => {
              const active = selectedType === type;

              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={
                    active
                      ? "rounded-full border border-brand-500 bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(236,72,153,0.22)] transition-all duration-300"
                      : isDark
                        ? "rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-zinc-300 transition-all duration-300 hover:border-white/25 hover:bg-white/10 hover:text-white"
                        : "rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-all duration-300 hover:border-stone-500 hover:text-stone-950"
                  }
                  style={{ transitionDelay: `${index * 35}ms` }}
                >
                  {copy.filters[type]}
                </button>
              );
            })}
          </div>

          {configErrorMessage || errorMessage ? (
            <div className={isDark ? "mt-10 rounded-3xl border border-red-500/20 bg-red-500/10 px-6 py-8 text-sm text-red-200" : "mt-10 rounded-3xl border border-red-300 bg-red-50 px-6 py-8 text-sm text-red-700"}>
              {configErrorMessage ?? errorMessage}
            </div>
          ) : isLoading ? (
            <div className={isDark ? "mt-10 rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center text-zinc-400" : "mt-10 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center text-stone-600"}>
              {copy.loading}
            </div>
          ) : items.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {items.map((item, index) => (
                <Link key={`${item.kind}-${item.id}-${item.slug}`} href={`/playlists/${item.slug}`} className="group block">
                  <article
                    className={
                      isDark
                        ? "overflow-hidden rounded-[1.75rem] border border-white/10 bg-zinc-950/90 transition-all duration-300 hover:-translate-y-1 hover:border-white/20"
                        : "overflow-hidden rounded-[1.75rem] border border-stone-300 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-stone-500"
                    }
                    style={{ transitionDelay: `${index * 25}ms` }}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <ImageWithFallback
                        src={item.cover_url.cropped_image || item.cover_url.medium}
                        alt={item.title}
                        width={720}
                        height={540}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
                      <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                        <PlaylistIcon />
                        {item.kind}
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <p className="text-xs uppercase tracking-[0.2em] text-zinc-300">{item.tracks_count} {copy.tracks}</p>
                        <h2 className="mt-2 text-2xl font-black tracking-tight text-white">{item.title}</h2>
                      </div>
                    </div>

                      <div className="p-5">
                        <div className="flex items-center gap-3">
                        <ImageWithFallback src={item.user.avatar_url.small} alt={item.user.username} width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
                        <div>
                          <p className={isDark ? "text-xs uppercase tracking-[0.18em] text-zinc-500" : "text-xs uppercase tracking-[0.18em] text-stone-500"}>{copy.by}</p>
                          <p className="text-sm font-semibold">{item.user.username}</p>
                        </div>
                      </div>
                      <p className={isDark ? "mt-4 line-clamp-2 text-sm text-zinc-400" : "mt-4 line-clamp-2 text-sm text-stone-600"}>
                        {item.summary}
                      </p>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          ) : (
            <div className={isDark ? "mt-10 rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center text-zinc-400" : "mt-10 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center text-stone-600"}>
              {copy.empty}
            </div>
          )}
        </div>
      </section>

      {featuredArtists.length > 0 ? <FeaturedArtistsSection artists={featuredArtists} /> : null}
    </main>
  );
}
