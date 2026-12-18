"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { NavbarSection } from "@/components/sections/navbar-section";
import { FooterSection } from "@/components/sections/footer-section";
import { usePreferences } from "@/components/ui/preferences-provider";
import { mapTrackListItem, type TrackListItem } from "@/lib/api/tracks";
import { usePlayer } from "@/components/player/player-provider";
import { getTrackActionLabel, getTrackSourceLabel } from "@/lib/track-playback";
import { listenerFetch } from "@/lib/api-base-url";

const GENRES = [
  { tag: "rap-gospel", label: "Rap Gospel" },
  { tag: "gospel-trap", label: "Gospel Trap" },
  { tag: "gospel-hip-hop", label: "Gospel Hip-Hop" },
  { tag: "worship-rap", label: "Worship Rap" },
  { tag: "alternative-gospel", label: "Alternative Gospel" },
  { tag: "gospel-rb", label: "Gospel R&B" },
];

function tagToLabel(tag: string) {
  return GENRES.find((g) => g.tag === tag)?.label ?? tag.replace(/-/g, " ");
}


function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M8 6.5v11l9-5.5z" />
    </svg>
  );
}

export function TracksGenrePage({ tag }: { tag: string }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const { selectTrack, currentTrack, isPlaying, togglePlayback } = usePlayer();

  const [genreTracks, setGenreTracks] = useState<TrackListItem[]>([]);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_RAPGOSPEL_API_URL?.replace(/\/+$/, "") ?? "";
    if (!base) return;
    listenerFetch(`${base}/tracks?tag=${tag}&per_page=12`, { headers: { Accept: "application/json" } })
      .then((r) => r.json() as Promise<Record<string, unknown>>)
      .then((p) => {
        const list = Array.isArray(p.data) ? p.data : [];
        setGenreTracks(list.map(mapTrackListItem));
      })
      .catch(() => {});
  }, [tag]);

  const label = tagToLabel(tag);

  const copy = locale === "fr"
    ? { back: "Tous les titres", sub: `Morceaux du genre ${label}`, tracks: "morceaux", by: "par" }
    : { back: "All tracks", sub: `Tracks in the ${label} genre`, tracks: "tracks", by: "by" };

  const muted = isDark ? "text-zinc-400" : "text-stone-500";
  const mutedSm = isDark ? "text-zinc-500" : "text-stone-400";

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <NavbarSection />

      <section className="px-4 py-12 sm:px-8">
        <div className="mx-auto max-w-6xl space-y-8">

          {/* Back */}
          <Link href="/tracks" className={`inline-flex items-center gap-1.5 text-sm transition ${isDark ? "text-zinc-400 hover:text-white" : "text-stone-500 hover:text-stone-950"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-3.5 w-3.5"><path d="m15 18-6-6 6-6" /></svg>
            {copy.back}
          </Link>

          {/* Header */}
          <div>
            <p className={`text-xs uppercase tracking-[0.2em] ${mutedSm}`}>Genre</p>
            <h1 className="mt-2 text-5xl font-black tracking-tight md:text-6xl">{label}</h1>
            <p className={`mt-3 text-sm ${muted}`}>{genreTracks.length} {copy.tracks}</p>
          </div>

          {/* Genre chips */}
          <div className="flex flex-wrap gap-2">
            {GENRES.map((g) => (
              <Link
                key={g.tag}
                href={`/tracks/genre/${g.tag}`}
                className={g.tag === tag
                  ? (isDark ? "rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-white" : "rounded-full border border-stone-500 bg-stone-950 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-white")
                  : (isDark ? "rounded-full border border-white/10 px-4 py-1.5 text-xs uppercase tracking-[0.15em] text-zinc-400 transition hover:border-white/25 hover:text-white" : "rounded-full border border-stone-200 px-4 py-1.5 text-xs uppercase tracking-[0.15em] text-stone-500 transition hover:border-stone-400 hover:text-stone-950")}
              >
                {g.label}
              </Link>
            ))}
          </div>

          {/* Track grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {genreTracks.map((track) => {
              const isCurrentlyPlaying = currentTrack?.id === track.id && isPlaying;
              return (
                <div
                  key={track.id}
                  className={`group relative overflow-hidden rounded-[1.75rem] border transition ${isDark ? "border-white/10 bg-zinc-950/85 hover:border-white/20" : "border-stone-200 bg-white hover:border-stone-400"}`}
                >
                  <Link href={`/tracks/${track.slug}`} className="block">
                    <div className="relative aspect-square overflow-hidden">
                      <Image src={track.cover_url.small} alt={track.title} fill className="object-cover transition duration-300 group-hover:scale-105" />
                    </div>
                  </Link>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <Link href={`/tracks/${track.slug}`} className="block truncate text-sm font-bold hover:opacity-80">{track.title}</Link>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <p className={`truncate text-xs ${mutedSm}`}>{copy.by} @{track.user.username}</p>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${isDark ? "border-white/10 text-zinc-300" : "border-stone-200 text-stone-600"}`}>
                            {getTrackSourceLabel(track, locale)}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => isCurrentlyPlaying ? togglePlayback() : selectTrack(track)}
                        className={`flex min-w-20 shrink-0 items-center justify-center rounded-full border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] transition ${isDark ? "border-white/20 bg-white/8 text-zinc-300 hover:bg-white/15 hover:text-white" : "border-stone-300 bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-950"}`}
                      >
                        {isCurrentlyPlaying ? <PlayIcon /> : getTrackActionLabel(track, locale)}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      <FooterSection />
    </main>
  );
}
