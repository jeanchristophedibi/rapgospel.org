"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FooterSection } from "@/components/sections/footer-section";
import { NavbarSection } from "@/components/sections/navbar-section";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import { listenerFetch } from "@/lib/api-base-url";
import { getPublicArtistsApiBaseUrl, mapArtistListItem, type ArtistListItem } from "@/lib/api/artists";
import { mapTrackListItem, type TrackListItem } from "@/lib/api/tracks";
import { SectionTitle, StatusBox, TrackRows, VerifiedBadge, useLecteurTheme } from "@/components/lecteur/lecteur";

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 shrink-0" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

async function getList(url: string, signal: AbortSignal) {
  const response = await listenerFetch(url, { headers: { Accept: "application/json" }, signal });
  if (!response.ok) throw new Error(String(response.status));
  const payload = (await response.json()) as Record<string, unknown>;
  return Array.isArray(payload.data) ? payload.data : [];
}

export function SearchPage() {
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const t = useLecteurTheme(isDark);
  const fr = locale === "fr";
  const [query, setQuery] = useState("");
  const [artists, setArtists] = useState<ArtistListItem[]>([]);
  const [tracks, setTracks] = useState<TrackListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const copy = fr
    ? { title: "Recherche", placeholder: "Un artiste, un titre…", artists: "Artistes", tracks: "Titres", latest: "Derniers sons", noArtists: "Aucun artiste ne correspond.", noTracks: "Aucun titre ne correspond. Essaie un autre mot.", failed: "La recherche ne répond pas. Réessaie dans un instant.", searching: "Recherche…", play: "Lire", pause: "Pause", verified: "Artiste vérifié" }
    : { title: "Search", placeholder: "An artist, a track…", artists: "Artists", tracks: "Tracks", latest: "Latest tracks", noArtists: "No matching artist.", noTracks: "No matching track. Try another word.", failed: "Search is not responding. Try again in a moment.", searching: "Searching…", play: "Play", pause: "Pause", verified: "Verified artist" };

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) setQuery(initial);
  }, []);

  useEffect(() => {
    const base = getPublicArtistsApiBaseUrl();
    if (!base) {
      setError(true);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const term = query.trim();
    // Wait for a pause in typing before calling the API.
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(false);
      const search = term ? `&search=${encodeURIComponent(term)}` : "";
      Promise.all([
        getList(`${base}/artists?per_page=8${search}`, controller.signal),
        getList(`${base}/tracks?per_page=${term ? 20 : 8}${search}`, controller.signal),
      ])
        .then(([rawArtists, rawTracks]) => {
          setArtists(rawArtists.map(mapArtistListItem));
          setTracks(rawTracks.map(mapTrackListItem));
        })
        .catch((reason: unknown) => {
          if (reason instanceof DOMException && reason.name === "AbortError") return;
          setError(true);
        })
        .finally(() => setLoading(false));
      window.history.replaceState(null, "", term ? `/search?q=${encodeURIComponent(term)}` : "/search");
    }, term ? 250 : 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const hasQuery = query.trim().length > 0;

  return (
    <main className={t.page}>
      <NavbarSection />

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-8 md:py-12">
        <h1 className="text-6xl leading-[0.9] sm:text-8xl">{copy.title}</h1>
        <label htmlFor="search-query" className={`mt-6 flex min-h-14 max-w-2xl items-center gap-3 rounded-full border px-5 ${isDark ? "border-white/10 bg-zinc-900/70 focus-within:border-white/30" : "border-stone-300 bg-white focus-within:border-stone-500"}`}>
          <span className={t.muted}><SearchIcon /></span>
          <span className="sr-only">{copy.title}</span>
          <input
            id="search-query"
            type="search"
            autoFocus
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.placeholder}
            className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-zinc-500"
          />
          {loading ? <span className={`font-mono text-xs ${t.muted}`} aria-live="polite">{copy.searching}</span> : null}
        </label>

        {error ? (
          <div className="mt-8"><StatusBox isDark={isDark} tone="error">{copy.failed}</StatusBox></div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="min-w-0">
              <SectionTitle>{copy.artists}</SectionTitle>
              <div className="mt-4 space-y-3">
                {artists.length > 0 ? artists.map((artist) => (
                  <Link key={artist.username} href={`/artists/${artist.username}`} className={`flex min-h-14 items-center gap-3 rounded-xl px-2 py-2 transition ${t.hover}`}>
                    <ImageWithFallback src={artist.avatar_url.small} alt="" width={52} height={52} className="h-13 w-13 shrink-0 rounded-full object-cover" />
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 font-semibold">
                        <span className="truncate">{artist.full_name || artist.username}</span>
                        {artist.badge === "established" ? <VerifiedBadge label={copy.verified} className="h-4 w-4" /> : null}
                      </span>
                      {artist.city ? <span className={`block truncate text-sm ${t.muted}`}>{artist.city}</span> : null}
                    </span>
                  </Link>
                )) : !loading ? <p className={`text-sm ${t.muted}`}>{copy.noArtists}</p> : null}
              </div>
            </div>
            <div className="min-w-0">
              <SectionTitle>{hasQuery ? copy.tracks : copy.latest}</SectionTitle>
              <div className="mt-4">
                {tracks.length > 0 ? (
                  <TrackRows tracks={tracks} isDark={isDark} labels={copy} subtitle={(track) => [track.user.full_name, track.release_title && track.release_title !== track.title ? track.release_title : ""].filter(Boolean).join(" · ")} />
                ) : !loading ? <p className={`text-sm ${t.muted}`}>{copy.noTracks}</p> : null}
              </div>
            </div>
          </div>
        )}
      </section>

      <FooterSection />
    </main>
  );
}
