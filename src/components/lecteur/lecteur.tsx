"use client";

import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import type { Track } from "@/data/home-data";
import { usePlayer } from "@/components/player/player-provider";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { PLATFORM_ICONS, PlatformIcon } from "@/components/lecteur/platform-icons";

// Shared pieces of the "Lecteur" pages: one big lime play action, plain numbered lists, cover rails.

export const PLATFORM_MARKS: Record<string, string> = {
  spotify: "SP",
  apple_music: "AM",
  youtube: "YT",
  deezer: "DZ",
  audiomack: "AU",
  boomplay: "BP",
  soundcloud: "SC",
};

export function platformMark(platform: string) {
  return PLATFORM_MARKS[platform.toLowerCase()] ?? platform.slice(0, 2).toUpperCase();
}

export function formatDuration(seconds?: number | null) {
  if (!seconds || seconds <= 0) return "";
  return `${Math.floor(seconds / 60)}:${String(Math.round(seconds) % 60).padStart(2, "0")}`;
}

export function totalMinutes(tracks: Track[]) {
  const seconds = tracks.reduce((sum, track) => sum + (track.duration ?? 0), 0);
  return seconds > 0 ? Math.max(1, Math.round(seconds / 60)) : 0;
}

export function releaseKindLabel(kind?: string) {
  if (kind === "ep") return "EP";
  if (kind === "album") return "Album";
  if (kind === "single") return "Single";
  if (kind === "playlist") return "Playlist";
  return kind ?? "";
}

export function useLecteurTheme(isDark: boolean) {
  return {
    page: isDark ? "min-h-screen bg-[#141414] text-white pb-24" : "min-h-screen bg-stone-100 text-stone-950 pb-24",
    muted: isDark ? "text-zinc-400" : "text-stone-600",
    line: isDark ? "border-white/10" : "border-stone-200",
    card: isDark ? "rounded-2xl bg-zinc-900/70 p-5" : "rounded-2xl border border-stone-200 bg-white p-5",
    ghost: isDark ? "border-white/15 hover:border-white/40" : "border-stone-300 hover:border-stone-600",
    hover: isDark ? "hover:bg-white/5" : "hover:bg-stone-200/60",
    pillOn: isDark ? "border-white bg-white text-[#141414]" : "border-stone-950 bg-stone-950 text-white",
  };
}

export function VerifiedBadge({ label, className = "h-5 w-5" }: { label: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} role="img" aria-label={label}>
      <path fill="#A4EE22" d="M12 1.5l2.6 1.9 3.2-.2.9 3.1 2.6 1.9-1 3 1 3-2.6 1.9-.9 3.1-3.2-.2L12 22.5l-2.6-1.9-3.2.2-.9-3.1-2.6-1.9 1-3-1-3 2.6-1.9.9-3.1 3.2.2z" />
      <path fill="none" stroke="#141414" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" d="M8 12.3l2.6 2.6L16.2 9.3" />
    </svg>
  );
}

export function PlayIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l12-7.5z" /></svg>;
}

export function PauseIcon({ className = "h-6 w-6" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>;
}

export function EqBars() {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      <span className="h-full w-[3px] origin-bottom animate-[rg-eq_0.9s_ease-in-out_infinite] bg-brand-500" />
      <span className="h-full w-[3px] origin-bottom animate-[rg-eq_0.9s_ease-in-out_0.2s_infinite] bg-brand-500" />
      <span className="h-full w-[3px] origin-bottom animate-[rg-eq_0.9s_ease-in-out_0.4s_infinite] bg-brand-500" />
    </span>
  );
}

export function BigPlayButton({ playing, onClick, label, disabled, size = "lg" }: { playing: boolean; onClick: () => void; label: string; disabled?: boolean; size?: "lg" | "sm" }) {
  const box = size === "lg" ? "h-16 w-16" : "h-11 w-11";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`grid ${box} shrink-0 place-items-center rounded-full bg-brand-500 text-[#0f1a00] shadow-[0_12px_32px_rgba(164,238,34,0.25)] transition hover:scale-105 active:scale-95 disabled:opacity-40`}
    >
      {playing ? <PauseIcon className={size === "lg" ? "h-6 w-6" : "h-4 w-4"} /> : <PlayIcon className={size === "lg" ? "ml-1 h-6 w-6" : "ml-0.5 h-4 w-4"} />}
    </button>
  );
}

export function PlatformButtons({ links, isDark }: { links: { platform: string; url: string; label?: string }[]; isDark: boolean }) {
  const t = useLecteurTheme(isDark);
  const seen = new Set<string>();
  return (
    <>
      {links.filter((link) => !seen.has(link.platform) && seen.add(link.platform)).map((link) => (
        <a
          key={`${link.platform}-${link.url}`}
          href={link.url}
          target="_blank"
          rel="noreferrer"
          aria-label={link.label ?? link.platform}
          title={link.label ?? link.platform}
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border font-mono text-[11px] font-semibold transition ${t.ghost}`}
        >
          {PLATFORM_ICONS[link.platform.toLowerCase()] ? <PlatformIcon d={PLATFORM_ICONS[link.platform.toLowerCase()]} /> : platformMark(link.platform)}
        </a>
      ))}
    </>
  );
}

/** Plays `tracks` from the clicked one; clicking the current track pauses or resumes it. */
export function usePlayList(tracks: Track[]) {
  const { currentTrackId, isPlaying, playTrackList, togglePlayback } = usePlayer();
  const listPlaying = isPlaying && tracks.some((track) => track.id === currentTrackId);

  const play = (trackId?: Track["id"]) => {
    if (tracks.length === 0) return;
    const isCurrent = trackId !== undefined ? trackId === currentTrackId : tracks.some((track) => track.id === currentTrackId);
    if (isCurrent) {
      togglePlayback();
      return;
    }
    playTrackList(tracks, trackId);
  };

  return { play, listPlaying, currentTrackId, isPlaying };
}

export function TrackRows({
  tracks,
  isDark,
  subtitle,
  showCover = true,
  labels,
  queue,
}: {
  tracks: Track[];
  isDark: boolean;
  subtitle?: (track: Track) => string;
  showCover?: boolean;
  labels: { play: string; pause: string };
  /** Full list to play when only part of it is shown. */
  queue?: Track[];
}) {
  const t = useLecteurTheme(isDark);
  const { play, currentTrackId, isPlaying } = usePlayList(queue ?? tracks);

  return (
    <ol>
      {tracks.map((track, index) => {
        const active = track.id === currentTrackId;
        const sub = subtitle ? subtitle(track) : track.user.full_name || track.user.name || "";
        return (
          <li key={track.id} className={`relative border-b ${t.line}`}>
            {/* The whole row plays; the title opens the track's page. The button lies under the row's content. */}
            <button
              type="button"
              onClick={() => play(track.id)}
              aria-label={`${active && isPlaying ? labels.pause : labels.play} ${track.title}`}
              className={`absolute inset-0 rounded-xl transition ${t.hover}`}
            />
            <div className={`pointer-events-none relative grid w-full items-center gap-3 px-2 py-2.5 ${showCover ? "grid-cols-[1.75rem_3rem_minmax(0,1fr)_auto]" : "grid-cols-[1.75rem_minmax(0,1fr)_auto]"}`}>
              <span className={`font-mono text-sm tabular-nums ${active ? "text-brand-500" : t.muted}`}>{active && isPlaying ? <EqBars /> : index + 1}</span>
              {showCover ? <ImageWithFallback src={track.cover_url.small} alt="" width={48} height={48} className="h-12 w-12 rounded-lg object-cover" /> : null}
              <span className="min-w-0">
                <Link href={`/tracks/${track.slug}`} className={`pointer-events-auto block w-fit max-w-full truncate font-semibold hover:underline ${active ? "text-brand-500" : ""}`}>{track.title}</Link>
                {sub ? <span className={`block truncate text-sm ${t.muted}`}>{sub}</span> : null}
              </span>
              <span className={`font-mono text-xs tabular-nums ${t.muted}`}>{formatDuration(track.duration)}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export type CoverItem = { key: string; href: string; title: string; subtitle?: string; cover: string; /** Shared with the cover of the detail page, which it grows into. Unique on the page. */ transitionName?: string };

export function CoverTile({ item, isDark }: { item: CoverItem; isDark: boolean }) {
  const t = useLecteurTheme(isDark);
  return (
    <Link href={item.href} className="rg-rise group block min-w-0">
      <ViewTransition name={item.transitionName} share="rg-morph" default="none">
        <span className="block overflow-hidden rounded-xl">
          <ImageWithFallback src={item.cover} alt="" width={360} height={360} className="aspect-square w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
        </span>
      </ViewTransition>
      <span className="mt-2 block truncate text-sm font-semibold">{item.title}</span>
      {item.subtitle ? <span className={`block truncate text-xs ${t.muted}`}>{item.subtitle}</span> : null}
    </Link>
  );
}

export function CoverRail({ items, isDark, label }: { items: CoverItem[]; isDark: boolean; label: string }) {
  return (
    <div className="grid snap-x snap-mandatory auto-cols-[minmax(9.5rem,11rem)] grid-flow-col gap-4 overflow-x-auto pb-2" tabIndex={0} aria-label={label}>
      {items.map((item) => (
        <div key={item.key} className="min-w-0 snap-start">
          <CoverTile item={item} isDark={isDark} />
        </div>
      ))}
    </div>
  );
}

export function CoverGrid({ items, isDark }: { items: CoverItem[]; isDark: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => <CoverTile key={item.key} item={item} isDark={isDark} />)}
    </div>
  );
}

export function SectionTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`text-[clamp(1.5rem,8.5vw,1.875rem)] sm:text-4xl ${className}`}>{children}</h2>;
}

export function MonoLabel({ children, isDark, className = "" }: { children: ReactNode; isDark: boolean; className?: string }) {
  const t = useLecteurTheme(isDark);
  return <p className={`font-mono text-xs uppercase tracking-[0.14em] ${t.muted} ${className}`}>{children}</p>;
}

export function StatusBox({ children, isDark, tone = "neutral" }: { children: ReactNode; isDark: boolean; tone?: "neutral" | "error" }) {
  const base = tone === "error"
    ? (isDark ? "border-red-500/20 bg-red-500/10 text-red-200" : "border-red-300 bg-red-50 text-red-700")
    : (isDark ? "border-dashed border-white/10 text-zinc-400" : "border-dashed border-stone-300 text-stone-600");
  return <div className={`rounded-2xl border px-5 py-4 text-sm ${base}`}>{children}</div>;
}
