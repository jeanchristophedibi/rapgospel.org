"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { mapPlaylistDetail, type PlaylistDetailItem } from "@/lib/api/playlists";
import { usePlayer } from "@/components/player/player-provider";
import { getTrackActionLabel, getTrackSourceLabel, isExternalTrack } from "@/lib/track-playback";
import { listenerFetch } from "@/lib/api-base-url";

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d="M8 6.5v11l9-5.5z" /></svg>
  );
}

export function ReleaseDetailPage({ slug }: { slug: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const { selectTrack, currentTrack, isPlaying, togglePlayback } = usePlayer();

  const [release, setRelease] = useState<PlaylistDetailItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";
    if (!base) { setLoading(false); return; }
    listenerFetch(`${base}/releases/${slug}`, { headers: { Accept: "application/json" } })
      .then((r) => r.json() as Promise<Record<string, unknown>>)
      .then((p) => setRelease(mapPlaylistDetail(p)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  const tracks = release?.tracks ?? [];
  const type = release?.kind === "album" ? "Album" : release?.kind === "ep" ? "EP" : "Single";

  const copy = locale === "fr"
    ? { back: "Sorties", by: "par", released: "Sorti le", tracklist: "Tracklist", tracks: "morceaux", edit: "Modifier", buyAll: "Acheter l'album" }
    : { back: "Releases", by: "by", released: "Released", tracklist: "Tracklist", tracks: "tracks", edit: "Edit", buyAll: "Buy album" };

  const card = isDark
    ? "rounded-[1.75rem] border border-white/10 bg-zinc-950/85 p-6 md:p-8"
    : "rounded-[1.75rem] border border-stone-200 bg-white p-6 md:p-8";

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  if (loading || !release) return null;

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-4xl space-y-6">

          <Link href="/releases" className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {copy.back}
          </Link>

          {/* Hero */}
          <div className={card}>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <div className="relative aspect-square w-full max-w-[13rem] shrink-0 overflow-hidden rounded-2xl sm:h-48 sm:w-48 sm:max-w-none">
                <Image src={release.cover_url.large} alt={release.title} fill className="object-cover" />
              </div>
              <div className="flex flex-col justify-between">
                <div>
                  <span className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-widest ${isDark ? "border-white/15 text-zinc-400" : "border-stone-300 text-stone-500"}`}>
                    {type}
                  </span>
                  <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{release.title}</h1>
                  <p className={`mt-2 text-sm ${muted}`}>{copy.by} <Link href={`/${release.user.username}`} className="font-semibold hover:opacity-80">@{release.user.username}</Link></p>
                  <p className={`mt-1 text-xs ${mutedSm}`}>{copy.released} 2025 · {tracks.length} {copy.tracks}</p>
                </div>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <button
                    type="button"
                    onClick={() => selectTrack(tracks[0])}
                    className={isDark ? "flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 sm:w-auto" : "flex w-full items-center justify-center gap-2 rounded-xl bg-stone-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 sm:w-auto"}
                  >
                    <PlayIcon />
                    {locale === "fr" ? "Écouter" : "Play"}
                  </button>
                  <Link href={`/releases/${slug}/edit`} className={`flex w-full items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition sm:w-auto ${isDark ? "border-white/15 text-zinc-300 hover:border-white/30" : "border-stone-300 text-stone-600 hover:border-stone-500"}`}>
                    {copy.edit}
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Tracklist */}
          <div className={card}>
            <p className={`text-xs uppercase tracking-[0.18em] ${isDark ? "text-zinc-500" : "text-stone-400"}`}>Tracklist</p>
            <h2 className="mt-2 text-xl font-black tracking-tight">{tracks.length} {copy.tracks}</h2>

            <div className="mt-6 space-y-2">
              {tracks.map((track, i) => {
                const isCurrentlyPlaying = currentTrack?.id === track.id && isPlaying;
                return (
                  <div
                    key={track.id}
                    className={`flex items-center gap-3 rounded-2xl p-3 transition ${isDark ? "border border-white/8 hover:border-white/20 hover:bg-white/3" : "border border-stone-200 hover:border-stone-300 hover:bg-stone-50"}`}
                  >
                    <span className={`w-5 shrink-0 text-center text-xs ${mutedSm}`}>{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <Link href={`/tracks/${track.slug}`} className="block truncate text-sm font-semibold hover:opacity-80">{track.title}</Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <p className={`truncate text-xs ${mutedSm}`}>@{track.user.username}</p>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${isDark ? "border-white/10 text-zinc-300" : "border-stone-200 text-stone-600"}`}>
                          {getTrackSourceLabel(track, locale)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => isCurrentlyPlaying ? togglePlayback() : selectTrack(track)}
                      className={`flex min-w-16 shrink-0 items-center justify-center rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] transition ${isDark ? "border-white/15 bg-white/5 text-zinc-300 hover:bg-white/15 hover:text-white" : "border-stone-300 bg-stone-100 text-stone-600 hover:bg-stone-200"}`}
                    >
                      {isCurrentlyPlaying && !isExternalTrack(track) ? <PlayIcon /> : getTrackActionLabel(track, locale)}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </section>

      <FooterSection />
    </main>
  );
}
