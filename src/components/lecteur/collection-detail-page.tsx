"use client";

import Link from "next/link";
import { useEffect, useState, ViewTransition } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { BackLink } from "@/components/ui/back-link";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { ShareButton } from "@/components/ui/share-button";
import { listenerFetch } from "@/lib/api-base-url";
import { getPublicArtistsApiBaseUrl, mapArtistDetail, type ArtistDetailItem } from "@/lib/api/artists";
import { getPublicPlaylistsApiBaseUrl, mapPlaylistDetail, type PlaylistDetailItem } from "@/lib/api/playlists";
import { togglePlaylistSave } from "@/lib/api/social-dashboard";
import {
  BigPlayButton,
  CoverRail,
  MonoLabel,
  SectionTitle,
  StatusBox,
  TrackRows,
  releaseKindLabel,
  totalMinutes,
  useLecteurTheme,
  usePlayList,
} from "@/components/lecteur/lecteur";

type Endpoint = "releases" | "albums" | "playlists";

const BACK: Record<Endpoint, { href: string; fr: string; en: string }> = {
  releases: { href: "/releases", fr: "Sorties", en: "Releases" },
  albums: { href: "/albums", fr: "Albums", en: "Albums" },
  playlists: { href: "/playlists", fr: "Playlists", en: "Playlists" },
};

/** Release, album and playlist pages share one layout: cover, big play button, tracklist, more from the artist. */
/** `initialItem` and `initialArtist` come from the server; without them the page loads them itself. */
export function CollectionDetailPage({ slug, endpoint, initialItem, initialArtist }: { slug: string; endpoint: Endpoint; initialItem?: PlaylistDetailItem; initialArtist?: ArtistDetailItem }) {
  const { locale, theme } = usePreferences();
  const { user } = useAuth();
  const isDark = theme === "dark";
  const t = useLecteurTheme(isDark);
  const fr = locale === "fr";
  const [item, setItem] = useState<PlaylistDetailItem | null>(initialItem ?? null);
  const [artist, setArtist] = useState<ArtistDetailItem | null>(initialArtist ?? null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!initialItem);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const { play, listPlaying } = usePlayList(item?.tracks ?? []);

  const copy = fr
    ? { loading: "Chargement…", failed: "Impossible de charger cette page.", notFound: "Cette page n'existe pas ou n'est plus en ligne.", tracks: "titres", track: "titre", min: "min", listen: "Écouter", pause: "Pause", play: "Lire", share: "Partager", copied: "Lien copié", about: "À propos", more: "Autres sorties de", empty: "Aucun titre pour le moment.", save: "Sauvegarder", saved: "Sauvegardée", with: "avec" }
    : { loading: "Loading…", failed: "Unable to load this page.", notFound: "This page does not exist or is no longer online.", tracks: "tracks", track: "track", min: "min", listen: "Play", pause: "Pause", play: "Play", share: "Share", copied: "Link copied", about: "About", more: "More from", empty: "No tracks yet.", save: "Save", saved: "Saved", with: "with" };

  useEffect(() => {
    if (initialItem) return;
    const base = getPublicPlaylistsApiBaseUrl();
    if (!base) {
      setError(copy.failed);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    listenerFetch(`${base}/${endpoint}/${slug}`, { headers: { Accept: "application/json" }, signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(response.status === 404 ? copy.notFound : copy.failed);
        return response.json() as Promise<Record<string, unknown>>;
      })
      .then((payload) => setItem(mapPlaylistDetail(payload)))
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setItem(null);
        setError(reason instanceof Error ? reason.message : copy.failed);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- copy only changes with the locale
  }, [slug, endpoint, initialItem]);

  const artistHandle = item?.user.username;
  useEffect(() => {
    const base = getPublicArtistsApiBaseUrl();
    if (!base || !artistHandle || initialArtist) return;
    const controller = new AbortController();
    listenerFetch(`${base}/artists/${artistHandle}`, { headers: { Accept: "application/json" }, signal: controller.signal })
      .then((response) => (response.ok ? (response.json() as Promise<Record<string, unknown>>) : null))
      .then((payload) => setArtist(payload ? mapArtistDetail(payload) : null))
      .catch(() => {});
    return () => controller.abort();
  }, [artistHandle, initialArtist]);

  if (!item) {
    return (
      <main className={t.page}>
        <NavbarSection />
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
          <StatusBox isDark={isDark} tone={loading ? "neutral" : "error"}>{loading ? copy.loading : error || copy.failed}</StatusBox>
          {!loading ? <Link href={BACK[endpoint].href} className={`mt-4 inline-flex min-h-11 items-center text-sm font-semibold ${t.muted}`}>← {fr ? BACK[endpoint].fr : BACK[endpoint].en}</Link> : null}
        </section>
      </main>
    );
  }

  const owner = item.user.full_name || item.user.name || item.user.username;
  const minutes = totalMinutes(item.tracks);
  const date = item.release_date
    ? new Date(item.release_date).toLocaleDateString(fr ? "fr-FR" : "en-US", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) // UTC: same day on the server and in every browser
    : "";
  const facts = [
    `${item.tracks.length} ${item.tracks.length > 1 ? copy.tracks : copy.track}`,
    minutes ? `${minutes} ${copy.min}` : "",
  ].filter(Boolean).join(" · ");
  const otherReleases = (artist?.releases ?? []).filter((release) => release.slug !== item.slug);
  const isPlaylist = endpoint === "playlists" && item.kind === "playlist";

  const handleSave = async () => {
    try {
      setSaveError("");
      const payload = await togglePlaylistSave(item.slug, !saved);
      setSaved(payload.saved);
    } catch (reason) {
      setSaveError(reason instanceof Error ? reason.message : copy.failed);
    }
  };

  return (
    <main className={t.page}>
      <NavbarSection />

      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-8">
        <BackLink href={BACK[endpoint].href} label={fr ? BACK[endpoint].fr : BACK[endpoint].en} isDark={isDark} />
        <div className="mt-6 grid grid-cols-1 items-end gap-6 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-10">
          <ViewTransition name={`cover-${item.slug}`} share="rg-morph" default="none">
            <ImageWithFallback src={item.cover_url.large} alt="" width={576} height={576} sizes="(min-width: 1024px) 18rem, 16rem" preload fetchPriority="high" className="aspect-square w-full max-w-[16rem] rounded-2xl object-cover shadow-[0_26px_70px_rgba(0,0,0,0.45)] sm:max-w-none" />
          </ViewTransition>
          <div className="min-w-0">
            <MonoLabel isDark={isDark}>{[releaseKindLabel(item.kind), date].filter(Boolean).join(" · ")}</MonoLabel>
            <h1 className="mt-2 rg-title-md">{item.title}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              {artist ? <ImageWithFallback src={artist.avatar_url.small} alt="" width={28} height={28} className="h-7 w-7 rounded-full object-cover" /> : null}
              {artistHandle ? <Link href={`/artists/${artistHandle}`} className="font-semibold hover:underline">{owner}</Link> : <span className="font-semibold">{owner}</span>}
              <span className={t.muted}>· {facts}</span>
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <BigPlayButton playing={listPlaying} onClick={() => play()} disabled={item.tracks.length === 0} label={listPlaying ? copy.pause : `${copy.listen} ${item.title}`} />
              <ShareButton isDark={isDark} label={copy.share} copiedLabel={copy.copied} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition ${t.ghost}`} />
              {isPlaylist && user ? (
                <button type="button" onClick={() => void handleSave()} className={`min-h-11 rounded-full border px-5 text-sm font-semibold transition ${saved ? t.pillOn : t.ghost}`}>
                  {saved ? copy.saved : copy.save}
                </button>
              ) : null}
            </div>
            {saveError ? <p className="mt-2 text-xs text-red-400">{saveError}</p> : null}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 pb-12 pt-10 sm:px-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14">
        <div className="min-w-0">
          {item.tracks.length > 0 ? (
            <TrackRows
              tracks={item.tracks}
              isDark={isDark}
              showCover={isPlaylist}
              labels={copy}
              subtitle={(track) => {
                const name = track.user.full_name || track.user.name || "";
                return isPlaylist || name !== owner ? name : "";
              }}
            />
          ) : (
            <StatusBox isDark={isDark}>{copy.empty}</StatusBox>
          )}
        </div>
        <aside className="min-w-0 space-y-4">
          {item.description ? (
            <div className={t.card}>
              <MonoLabel isDark={isDark}>{copy.about}</MonoLabel>
              <p className="mt-3 leading-7">{item.description}</p>
            </div>
          ) : null}
        </aside>
      </section>

      {otherReleases.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-8">
          <SectionTitle>{copy.more} {owner}</SectionTitle>
          <div className="mt-4">
            <CoverRail
              isDark={isDark}
              label={`${copy.more} ${owner}`}
              items={otherReleases.map((release) => ({
                key: String(release.id),
                href: `/releases/${release.slug}`,
                title: release.title,
                subtitle: [releaseKindLabel(release.kind), release.release_date?.slice(0, 4)].filter(Boolean).join(" · "),
                cover: release.cover_url.medium,
              }))}
            />
          </div>
        </section>
      ) : null}

      <FooterSection />
    </main>
  );
}
