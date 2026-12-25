"use client";

import Link from "next/link";
import { useEffect, useState, ViewTransition } from "react";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { usePlayer } from "@/components/player/player-provider";
import { listenerFetch } from "@/lib/api-base-url";
import { getPublicPlaylistsApiBaseUrl, mapPlaylistDetail, mapPlaylistListItem, type PlaylistKind, type PlaylistListItem } from "@/lib/api/playlists";
import { BigPlayButton, CoverGrid, SectionTitle, StatusBox, releaseKindLabel, useLecteurTheme } from "@/components/lecteur/lecteur";

type Endpoint = "playlists" | "releases" | "albums";

const TITLES: Record<Endpoint, { fr: string; en: string }> = {
  playlists: { fr: "Playlists", en: "Playlists" },
  releases: { fr: "Sorties", en: "Releases" },
  albums: { fr: "Albums", en: "Albums" },
};

const KINDS: { value: PlaylistKind; fr: string; en: string }[] = [
  { value: "all", fr: "Tout", en: "All" },
  { value: "playlist", fr: "Playlists", en: "Playlists" },
  { value: "album", fr: "Albums", en: "Albums" },
  { value: "ep", fr: "EP", en: "EP" },
];

function hrefFor(endpoint: Endpoint, item: PlaylistListItem) {
  if (endpoint === "albums") return `/albums/${item.slug}`;
  if (item.kind === "playlist") return `/playlists/${item.slug}`;
  return `/releases/${item.slug}`;
}

/** Playlists, releases and albums lists: the first one large with a play button, then a grid of covers. Playlists change order every hour, the others go by date. */
/** `initialItems`: the unfiltered list, already loaded on the server. */
export function CollectionListPage({ endpoint, initialItems }: { endpoint: Endpoint; initialItems?: PlaylistListItem[] }) {
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const t = useLecteurTheme(isDark);
  const fr = locale === "fr";
  const [kind, setKind] = useState<PlaylistKind>("all");
  const [items, setItems] = useState<PlaylistListItem[]>(initialItems ?? []);
  const [loading, setLoading] = useState(!initialItems);
  const [error, setError] = useState<string | null>(null);
  const [playingSlug, setPlayingSlug] = useState<string | null>(null);
  const { playTrackList, togglePlayback, isPlaying } = usePlayer();

  const copy = fr
    ? { count: "éléments", tracks: "titres", listen: "Écouter", open: "Ouvrir", all: "Tout le catalogue", loading: "Chargement…", empty: "Rien ici pour le moment.", failed: "Impossible de charger cette liste." }
    : { count: "items", tracks: "tracks", listen: "Play", open: "Open", all: "Everything", loading: "Loading…", empty: "Nothing here yet.", failed: "Unable to load this list." };

  useEffect(() => {
    if (initialItems && kind === "all") {
      setItems(initialItems);
      setError(null);
      setLoading(false);
      return;
    }
    const base = getPublicPlaylistsApiBaseUrl();
    if (!base) {
      setError(copy.failed);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const url = new URL(`${base}/${endpoint}`);
    url.searchParams.set("per_page", "24");
    if (endpoint === "playlists") url.searchParams.set("sort", "shuffle");
    if (endpoint === "playlists" && kind !== "all") url.searchParams.set("kind", kind);
    setLoading(true);
    setError(null);
    listenerFetch(url.toString(), { headers: { Accept: "application/json" }, signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(copy.failed);
        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => setItems((Array.isArray(payload.data) ? payload.data : []).map(mapPlaylistListItem)))
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setItems([]);
        setError(reason instanceof Error ? reason.message : copy.failed);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- copy only changes with the locale
  }, [endpoint, kind, initialItems]);

  const featured = items[0] ?? null;
  const rest = items.slice(1);

  const playItem = async (item: PlaylistListItem) => {
    if (playingSlug === item.slug) {
      togglePlayback();
      return;
    }
    const base = getPublicPlaylistsApiBaseUrl();
    if (!base) return;
    const detailEndpoint = item.kind === "playlist" ? "playlists" : endpoint === "albums" ? "albums" : "releases";
    const response = await listenerFetch(`${base}/${detailEndpoint}/${item.slug}`, { headers: { Accept: "application/json" } }).catch(() => null);
    if (!response?.ok) return;
    const detail = mapPlaylistDetail((await response.json()) as Record<string, unknown>);
    if (detail.tracks.length > 0) {
      playTrackList(detail.tracks);
      setPlayingSlug(item.slug);
    }
  };

  const subtitle = (item: PlaylistListItem) => [item.user.full_name, releaseKindLabel(item.kind), `${item.tracks_count} ${copy.tracks}`].filter(Boolean).join(" · ");

  return (
    <main className={t.page}>
      <NavbarSection />

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-8 md:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="rg-title">{fr ? TITLES[endpoint].fr : TITLES[endpoint].en}</h1>
          {!loading ? <p className={`font-mono text-xs uppercase tracking-[0.12em] ${t.muted}`}>{items.length} {copy.count}</p> : null}
        </div>

        {endpoint === "playlists" ? (
          <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
            {KINDS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setKind(item.value)}
                aria-pressed={kind === item.value}
                className={`min-h-11 shrink-0 rounded-full border px-5 text-sm font-semibold transition ${kind === item.value ? t.pillOn : t.ghost}`}
              >
                {fr ? item.fr : item.en}
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-8">
          {error ? (
            <StatusBox isDark={isDark} tone="error">{error}</StatusBox>
          ) : loading && items.length === 0 ? (
            // Full-height while loading: the footer stays below the fold instead of jumping.
            <div className="min-h-[100svh]"><StatusBox isDark={isDark}>{copy.loading}</StatusBox></div>
          ) : !featured ? (
            <StatusBox isDark={isDark}>{copy.empty}</StatusBox>
          ) : (
            <>
              <div className={`grid grid-cols-1 items-center gap-5 rounded-3xl p-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:p-6 ${isDark ? "bg-zinc-900/70" : "border border-stone-200 bg-white"}`}>
                <Link href={hrefFor(endpoint, featured)} className="block max-w-[14rem]">
                  <ViewTransition name={`cover-${featured.slug}`} share="rg-morph" default="none">
                    <ImageWithFallback src={featured.cover_url.large} alt="" width={448} height={448} sizes="14rem" preload fetchPriority="high" className="aspect-square w-full rounded-2xl object-cover" />
                  </ViewTransition>
                </Link>
                <div className="min-w-0">
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand-500">{releaseKindLabel(featured.kind)}{featured.release_date ? ` · ${featured.release_date.slice(0, 4)}` : ""}</p>
                  <h2 className="mt-2 text-4xl leading-[0.9] sm:text-5xl"><Link href={hrefFor(endpoint, featured)} className="hover:underline">{featured.title}</Link></h2>
                  <p className={`mt-3 text-sm ${t.muted}`}>{subtitle(featured)}</p>
                  {featured.description ? <p className={`mt-2 max-w-prose text-sm ${t.muted}`}>{featured.description}</p> : null}
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <BigPlayButton playing={playingSlug === featured.slug && isPlaying} onClick={() => void playItem(featured)} label={`${copy.listen} ${featured.title}`} />
                    <Link href={hrefFor(endpoint, featured)} className={`inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-semibold transition ${t.ghost}`}>{copy.open}</Link>
                  </div>
                </div>
              </div>

              {rest.length > 0 ? (
                <>
                  <SectionTitle className="mt-12">{copy.all}</SectionTitle>
                  <div className="mt-4">
                    <CoverGrid
                      isDark={isDark}
                      items={rest.map((item) => ({ key: `${item.kind}-${item.slug}`, href: hrefFor(endpoint, item), title: item.title, subtitle: subtitle(item), cover: item.cover_url.medium, transitionName: `cover-${item.slug}` }))}
                    />
                  </div>
                </>
              ) : null}
            </>
          )}
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
