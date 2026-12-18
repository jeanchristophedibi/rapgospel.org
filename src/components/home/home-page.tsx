"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { appName, displayHero } from "@/data/home-data";
import type { Artist, Playlist, Post, Release, Track } from "@/data/home-data";
import { fetchArticles } from "@/lib/api/articles";
import { mapArtistListItem } from "@/lib/api/artists";
import { mapEventListItem, type EventListItem } from "@/lib/api/events";
import { mapPlaylistListItem } from "@/lib/api/playlists";
import { mapTrackListItem } from "@/lib/api/tracks";
import { usePlayer } from "@/components/player/player-provider";
import { AlbumReleasesSection } from "@/components/sections/album-releases-section";
import { CuratedPlaylistsSection } from "@/components/sections/curated-playlists-section";
import { FeaturedArtistsSection } from "@/components/sections/featured-artists-section";
import { FooterSection } from "@/components/sections/footer-section";
import { HeaderSection } from "@/components/sections/header-section";
import { HeroSliderSection } from "@/components/sections/hero-slider-section";
import { HomeEventsSection } from "@/components/sections/home-events-section";
import { MainArticlesSection } from "@/components/sections/main-articles-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { TrackCarouselSection } from "@/components/sections/track-carousel-section";
import { ConstructionPage } from "@/components/system/construction-page";
import { usePreferences } from "@/components/ui/preferences-provider";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { buildCurrencyUrl } from "@/lib/currency";
import { listenerFetch } from "@/lib/api-base-url";

const API_BASE = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";

async function apiFetch(url: string): Promise<Record<string, unknown>> {
  const res = await listenerFetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) return {};
  return res.json() as Promise<Record<string, unknown>>;
}

function rawList(payload: Record<string, unknown>, ...keys: string[]): unknown[] {
  for (const key of keys) {
    if (Array.isArray(payload[key])) return payload[key] as unknown[];
  }
  return [];
}

function HomeEditorialSkeleton({ isDark }: { isDark: boolean }) {
  return (
    <section className="px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className={isDark ? "overflow-hidden rounded-[2rem] border border-white/10 bg-zinc-950/80 p-5 sm:p-8" : "overflow-hidden rounded-[2rem] border border-stone-200 bg-white p-5 sm:p-8"}>
          <div className={isDark ? "h-4 w-24 animate-pulse rounded bg-white/10" : "h-4 w-24 animate-pulse rounded bg-stone-200"} />
          <div className={isDark ? "mt-5 h-10 w-3/4 animate-pulse rounded bg-white/10 sm:h-14" : "mt-5 h-10 w-3/4 animate-pulse rounded bg-stone-200 sm:h-14"} />
          <div className={isDark ? "mt-4 h-20 w-full max-w-3xl animate-pulse rounded bg-white/10" : "mt-4 h-20 w-full max-w-3xl animate-pulse rounded bg-stone-200"} />
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className={isDark ? "h-11 w-full animate-pulse rounded-full bg-white/10 sm:w-40" : "h-11 w-full animate-pulse rounded-full bg-stone-200 sm:w-40"} />
            <div className={isDark ? "h-11 w-full animate-pulse rounded-full bg-white/10 sm:w-40" : "h-11 w-full animate-pulse rounded-full bg-stone-200 sm:w-40"} />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className={isDark ? "aspect-[16/9] animate-pulse rounded-[2rem] bg-white/10" : "aspect-[16/9] animate-pulse rounded-[2rem] bg-stone-200"} />
          <div className="space-y-4">
            <div className={isDark ? "h-28 animate-pulse rounded-[1.5rem] bg-white/10" : "h-28 animate-pulse rounded-[1.5rem] bg-stone-200"} />
            <div className={isDark ? "h-28 animate-pulse rounded-[1.5rem] bg-white/10" : "h-28 animate-pulse rounded-[1.5rem] bg-stone-200"} />
            <div className={isDark ? "h-28 animate-pulse rounded-[1.5rem] bg-white/10" : "h-28 animate-pulse rounded-[1.5rem] bg-stone-200"} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  const { locale, theme, currency } = usePreferences();
  const isDark = theme === "dark";
  const currentUser = null;
  const { currentTrackId, isPlaying, toggleTrack } = usePlayer();
  const splitCopy = locale === "fr"
    ? {
        eyebrow: "Nouvelle separation",
        title: "RapGospel Web reste concentre sur l'écoute.",
        body: "Les beats, licences, kits et services producer vivent maintenant dans un beatstore dédié afin que les titres, playlists et pages artistes restent entièrement tournes vers l'écoute.",
        browseTracks: "Parcourir les titres",
        discoverBeatstore: "Découvrir le beatstore",
      }
    : {
        eyebrow: "New split",
        title: "RapGospel Web stays focused on listening.",
        body: "Beats, licenses, kits and producer services now live in a dedicated beatstore so tracks, playlists and artist pages remain purely listening-first.",
        browseTracks: "Browse tracks",
        discoverBeatstore: "Discover the beatstore",
      };
  const sectionsCopy = locale === "fr"
    ? {
        podcastsTitle: "Podcasts",
        podcastsSubtitle: "Écoutez les podcasts de la communauté",
        recentReleasesTitle: "Sorties recentes",
        recentReleasesSubtitle: "Écoutez les dernières sorties sur rapgospel.org",
        latestTracksTitle: "Derniers titres",
        latestTracksSubtitle: "Écoutez les derniers morceaux de notre communauté",
        curatedPlaylistsTitle: "Playlists selectionnees",
        curatedPlaylistsSubtitle: "Des collections choisies pour chaque humeur",
      }
    : {
        podcastsTitle: "Podcasts",
        podcastsSubtitle: "Listen to podcasts from the community",
        recentReleasesTitle: "Recent releases",
        recentReleasesSubtitle: "Listen to the latest releases on rapgospel.org",
        latestTracksTitle: "Last Tracks",
        latestTracksSubtitle: "Listen to the latest music from our community",
        curatedPlaylistsTitle: "Curated Playlists",
        curatedPlaylistsSubtitle: "Selected collections for each mood",
      };

  const [postsLoading, setPostsLoading] = useState(true);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [podcasts, setPodcasts] = useState<Track[]>([]);
  const [events, setEvents] = useState<EventListItem[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [albums, setAlbums] = useState<Playlist[]>([]);
  const [releases, setReleases] = useState<Release[]>([]);
  const isHomeUnderConstruction = !postsLoading
    && tracks.length === 0
    && podcasts.length === 0
    && events.length === 0
    && posts.length === 0
    && artists.length === 0
    && playlists.length === 0
    && albums.length === 0
    && releases.length === 0;

  useEffect(() => {
    fetchArticles()
      .then(({ articles }) => {
        setPosts(articles.map((article) => ({
          ...article,
          category: article.category ?? undefined,
        })));
      })
      .finally(() => {
        setPostsLoading(false);
      });

    if (!API_BASE) {
      return;
    }

    apiFetch(buildCurrencyUrl(`${API_BASE}/tracks?per_page=9`, currency))
      .then((p) => setTracks(rawList(p, "data", "tracks").map(mapTrackListItem)))
      .catch(() => {});

    apiFetch(buildCurrencyUrl(`${API_BASE}/tracks?kind=podcast&per_page=6`, currency))
      .then((p) => setPodcasts(rawList(p, "data", "tracks").map(mapTrackListItem)))
      .catch(() => {});

    apiFetch(buildCurrencyUrl(`${API_BASE}/events?scope=upcoming&per_page=6`, currency))
      .then((p) => setEvents(rawList(p, "data", "events").map(mapEventListItem)))
      .catch(() => {});

    apiFetch(buildCurrencyUrl(`${API_BASE}/artists?featured_only=1&per_page=8`, currency))
      .then((p) => {
        const mapped = rawList(p, "featured_artists", "data", "artists").map(mapArtistListItem);
        setArtists(mapped);
      })
      .catch(() => {});

    apiFetch(buildCurrencyUrl(`${API_BASE}/playlists?kind=playlist&per_page=8`, currency))
      .then((p) => setPlaylists(rawList(p, "data", "playlists").map(mapPlaylistListItem)))
      .catch(() => {});

    apiFetch(buildCurrencyUrl(`${API_BASE}/playlists?kind=album&per_page=4`, currency))
      .then((p) => {
        const mapped = rawList(p, "data", "playlists").map(mapPlaylistListItem);
        setAlbums(mapped);
        setReleases(mapped as Release[]);
      })
      .catch(() => {});
  }, [currency]);

  if (isHomeUnderConstruction) {
    return (
      <ConstructionPage
        title={locale === "fr" ? "Accueil en construction" : "Home under construction"}
        description={locale === "fr"
          ? "Les sections principales de l'accueil ne retournent pas encore de contenu depuis l'API. La page sera affichée ici dès que plusieurs blocs seront alimentés."
          : "The main home sections do not return content from the API yet. The page will appear here as soon as multiple blocks are populated."}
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
    <main className={isDark ? "min-h-screen bg-black pb-24 text-white" : "min-h-screen bg-stone-100 pb-24 text-stone-950"}>
      <NavbarSection />
      <ScrollReveal delay={40}>
        {postsLoading || posts.length === 0
          ? <HomeEditorialSkeleton isDark={isDark} />
          : !currentUser && displayHero
            ? <HeroSliderSection posts={posts} appName={appName} upcomingEvents={events} />
            : <HeaderSection posts={posts} />
        }
      </ScrollReveal>

      <ScrollReveal delay={120}>
        <section className="px-4 py-4 sm:px-8 sm:py-6">
          <div className={isDark ? "mx-auto max-w-7xl rounded-[2rem] border border-white/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))] p-5 sm:p-8" : "mx-auto max-w-7xl rounded-[2rem] border border-stone-200 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(245,245,244,0.92))] p-5 sm:p-8"}>
            <p className={isDark ? "text-xs uppercase tracking-[0.24em] text-zinc-400" : "text-xs uppercase tracking-[0.24em] text-stone-500"}>{splitCopy.eyebrow}</p>
            <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <h2 className={isDark ? "text-2xl font-black tracking-tight text-white sm:text-4xl" : "text-2xl font-black tracking-tight text-stone-950 sm:text-4xl"}>{splitCopy.title}</h2>
                <p className={isDark ? "mt-4 text-sm leading-7 text-zinc-300 sm:text-base" : "mt-4 text-sm leading-7 text-stone-600 sm:text-base"}>
                  {splitCopy.body}
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href="/tracks" className={isDark ? "inline-flex w-full justify-center rounded-full border border-white/15 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/5 sm:w-auto" : "inline-flex w-full justify-center rounded-full border border-stone-300 px-5 py-3 text-center text-sm font-semibold text-stone-900 transition hover:bg-stone-100 sm:w-auto"}>
                  {splitCopy.browseTracks}
                </Link>
                <Link href="/beatstore" className={isDark ? "inline-flex w-full justify-center rounded-full bg-white px-5 py-3 text-center text-sm font-semibold text-black transition hover:bg-zinc-200 sm:w-auto" : "inline-flex w-full justify-center rounded-full bg-stone-950 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-stone-800 sm:w-auto"}>
                  {splitCopy.discoverBeatstore}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {events.length > 0 && (
        <ScrollReveal delay={160}>
          <HomeEventsSection events={events} />
        </ScrollReveal>
      )}
      {postsLoading || posts.length === 0 ? null : (
        <ScrollReveal delay={200}>
          <MainArticlesSection posts={posts} />
        </ScrollReveal>
      )}
      {releases.length > 0 && (
        <ScrollReveal delay={220}>
          <AlbumReleasesSection releases={releases} />
        </ScrollReveal>
      )}

      {podcasts.length > 0 && (
        <ScrollReveal delay={240}>
          <TrackCarouselSection
            title={sectionsCopy.podcastsTitle}
            subtitle={sectionsCopy.podcastsSubtitle}
            data={podcasts}
            currentTrackId={currentTrackId}
            isPlaying={isPlaying}
            onToggleTrack={toggleTrack}
          />
        </ScrollReveal>
      )}

      {albums.length > 0 && (
        <ScrollReveal delay={260}>
          <CuratedPlaylistsSection
            data={albums}
            title={sectionsCopy.recentReleasesTitle}
            subtitle={sectionsCopy.recentReleasesSubtitle}
          />
        </ScrollReveal>
      )}

      {tracks.length > 0 && (
        <ScrollReveal delay={280}>
          <TrackCarouselSection
            title={sectionsCopy.latestTracksTitle}
            subtitle={sectionsCopy.latestTracksSubtitle}
            data={tracks}
            currentTrackId={currentTrackId}
            isPlaying={isPlaying}
            onToggleTrack={toggleTrack}
          />
        </ScrollReveal>
      )}

      {artists.length > 0 && (
        <ScrollReveal delay={300}>
          <FeaturedArtistsSection artists={artists} />
        </ScrollReveal>
      )}

      {playlists.length > 0 && (
        <ScrollReveal delay={320}>
          <CuratedPlaylistsSection
            data={playlists}
            title={sectionsCopy.curatedPlaylistsTitle}
            subtitle={sectionsCopy.curatedPlaylistsSubtitle}
          />
        </ScrollReveal>
      )}

      <FooterSection />
    </main>
  );
}
