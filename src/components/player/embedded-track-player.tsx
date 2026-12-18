"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import type { TrackDetailItem } from "@/lib/api/tracks";
import {
  getTrackEmbedUrl,
  getTrackPlatformLabel,
  getTrackRedirectCtaLabel,
  getTrackSourceLabel,
  isExternalTrack,
  openTrackRedirect,
} from "@/lib/track-playback";

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M8 6.5v11l9-5.5z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M8 6h3v12H8zM13 6h3v12h-3z" />
    </svg>
  );
}

function VolumeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M11 5 6.5 9H3v6h3.5L11 19z" />
      <path d="M15.5 9.5a4 4 0 0 1 0 5" />
      <path d="M18.5 7a8 8 0 0 1 0 10" />
    </svg>
  );
}

function PlaybackSignal({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-1 rounded-full px-2 py-1 transition-all duration-300 ${
        active ? "bg-brand-600/15 text-brand-600 opacity-100" : "bg-transparent text-current opacity-45"
      }`}
    >
      {["h-3", "h-5", "h-4"].map((height, index) => (
        <span
          key={height}
          className={`rg-player-eq-bar w-1 rounded-full ${height} ${active ? "rg-player-eq-bar-active" : ""}`}
          style={{ animationDelay: `${index * 140}ms` }}
        />
      ))}
    </span>
  );
}

function formatTime(seconds: number) {
  const totalSeconds = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remainder = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function useHoldVibration() {
  const timerRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const stop = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(0);
    }
  };

  const start = () => {
    if (typeof window === "undefined" || typeof navigator === "undefined" || !("vibrate" in navigator)) {
      return;
    }

    stop();
    timerRef.current = window.setTimeout(() => {
      navigator.vibrate(14);
      intervalRef.current = window.setInterval(() => {
        navigator.vibrate(10);
      }, 170);
    }, 220);
  };

  useEffect(() => stop, []);

  return {
    onPointerDown: start,
    onPointerUp: stop,
    onPointerCancel: stop,
    onPointerLeave: stop,
  };
}

export function EmbeddedTrackPlayer({ track }: { track: TrackDetailItem }) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const searchParams = useSearchParams();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const playHoldVibration = useHoldVibration();

  const autoplay = searchParams.get("autoplay") === "1";
  const external = isExternalTrack(track);
  const embedUrl = useMemo(() => (external ? getTrackEmbedUrl(track) : null), [external, track]);
  const primaryExternalLink = track.external_links.find((item) => item.is_primary) ?? track.external_links[0] ?? null;

  const copy = locale === "fr"
    ? {
        open: "Ouvrir",
        play: "Lire",
        pause: "Pause",
        external: "Lecture externe",
        unavailable: "Aucun embed disponible pour cette plateforme.",
        poweredBy: "Player RapGospel",
      }
    : {
        open: "Open",
        play: "Play",
        pause: "Pause",
        external: "External playback",
        unavailable: "No embed is available for this platform.",
        poweredBy: "RapGospel player",
      };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || external || !track.audio_url) {
      return;
    }

    audio.volume = volume;
    audio.src = track.audio_url;
    audio.load();

    if (autoplay) {
      void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }

    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
  }, [autoplay, external, track.audio_url, volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || external) {
      return;
    }

    const handleLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };

    const handleTimeUpdate = () => {
      const time = audio.currentTime || 0;
      const total = Number.isFinite(audio.duration) ? audio.duration : 0;
      setCurrentTime(time);
      setProgress(total > 0 ? (time / total) * 100 : 0);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      setProgress(0);
    };

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [external]);

  const handleTogglePlayback = () => {
    if (external) {
      openTrackRedirect(track);
      return;
    }

    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (audio.paused) {
      void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      return;
    }

    audio.pause();
    setIsPlaying(false);
  };

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) {
      return;
    }

    const nextTime = (value / 100) * audio.duration;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
    setProgress(value);
  };

  const handleVolumeChange = (value: number) => {
    const safeValue = Math.max(0, Math.min(1, value));
    setVolume(safeValue);
    if (audioRef.current) {
      audioRef.current.volume = safeValue;
    }
  };

  return (
    <main className={isDark ? "min-h-screen bg-black text-white" : "min-h-screen bg-stone-100 text-stone-950"}>
      <div className="mx-auto flex min-h-screen max-w-3xl items-center justify-center p-3 sm:p-6">
        <section className={isDark ? "w-full overflow-hidden rounded-[1.75rem] border border-white/10 bg-zinc-950/95 shadow-2xl shadow-black/30" : "w-full overflow-hidden rounded-[1.75rem] border border-stone-300 bg-white shadow-2xl shadow-stone-300/30"}>
          <div className="grid gap-0 md:grid-cols-[220px_minmax(0,1fr)]">
            <div className="relative aspect-square md:aspect-auto md:h-full">
              <ImageWithFallback src={track.cover_url.large} alt={track.title} width={640} height={640} className="h-full w-full object-cover" />
            </div>

            <div className="p-4 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className={isDark ? "rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-300" : "rounded-full border border-stone-300 bg-stone-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-600"}>
                  {getTrackSourceLabel(track, locale)}
                </span>
                {primaryExternalLink ? (
                  <span className={isDark ? "rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-300" : "rounded-full border border-stone-300 bg-stone-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-600"}>
                    {getTrackPlatformLabel(primaryExternalLink.platform)}
                  </span>
                ) : null}
              </div>

              <p className={isDark ? "mt-4 text-sm text-zinc-400" : "mt-4 text-sm text-stone-500"}>{track.user.full_name || track.user.username}</p>
              <div className="mt-1 flex items-center gap-3">
                <h1 className="min-w-0 text-2xl font-black tracking-tight sm:text-3xl">{track.title}</h1>
                <PlaybackSignal active={isPlaying} />
              </div>
              {track.description ? (
                <p className={isDark ? "mt-3 max-w-xl text-sm leading-7 text-zinc-300" : "mt-3 max-w-xl text-sm leading-7 text-stone-600"}>
                  {track.description}
                </p>
              ) : null}

              {external ? (
                <div className="mt-6 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleTogglePlayback}
                      className={isDark ? "inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-zinc-200" : "inline-flex items-center gap-2 rounded-full bg-stone-950 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800"}
                    >
                      <PlayIcon />
                      {getTrackRedirectCtaLabel(track, locale)}
                    </button>
                    {primaryExternalLink ? (
                      <Link
                        href={primaryExternalLink.url}
                        target="_blank"
                        rel="noreferrer"
                        className={isDark ? "inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10" : "inline-flex rounded-full border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-900 hover:bg-stone-100"}
                      >
                        {copy.open}
                      </Link>
                    ) : null}
                  </div>

                  {embedUrl ? (
                    <div className="overflow-hidden rounded-[1.25rem] border border-white/10 bg-black">
                      <iframe
                        src={embedUrl}
                        title={`${track.title} embed`}
                        className="h-[352px] w-full"
                        loading="lazy"
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className={isDark ? "rounded-[1.25rem] border border-white/10 bg-black/40 p-4 text-sm text-zinc-400" : "rounded-[1.25rem] border border-stone-300 bg-stone-50 p-4 text-sm text-stone-600"}>
                      {copy.unavailable}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleTogglePlayback}
                      onPointerDown={playHoldVibration.onPointerDown}
                      onPointerUp={playHoldVibration.onPointerUp}
                      onPointerCancel={playHoldVibration.onPointerCancel}
                      onPointerLeave={playHoldVibration.onPointerLeave}
                      className={`rg-player-control-primary inline-flex h-12 w-12 items-center justify-center rounded-full ${isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-stone-950 text-white hover:bg-stone-800"} ${isPlaying ? "rg-player-control-live" : ""}`}
                    >
                      <span className={`relative z-[1] transition-transform duration-300 ${isPlaying ? "scale-100" : "scale-[0.92]"}`}>
                        {isPlaying ? <PauseIcon /> : <PlayIcon />}
                      </span>
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className={isDark ? "text-xs uppercase tracking-[0.2em] text-zinc-500" : "text-xs uppercase tracking-[0.2em] text-stone-500"}>{copy.poweredBy}</p>
                      <p className={isDark ? "mt-1 text-sm text-zinc-300" : "mt-1 text-sm text-stone-700"}>{isPlaying ? copy.pause : copy.play}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.1}
                      value={progress}
                      onChange={(event) => handleSeek(Number(event.target.value))}
                      aria-label="Track progress"
                      className="rg-range rg-player-range w-full"
                      style={{ ["--rg-range-fill" as string]: `${progress}%` }}
                    />
                    <div className="flex items-center justify-between text-xs">
                      <span className={isDark ? "text-zinc-500" : "text-stone-500"}>{formatTime(currentTime)}</span>
                      <span className={isDark ? "text-zinc-500" : "text-stone-500"}>{formatTime(duration)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <VolumeIcon />
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={volume}
                      onChange={(event) => handleVolumeChange(Number(event.target.value))}
                      aria-label="Volume"
                      className="rg-range rg-player-range w-full"
                      style={{ ["--rg-range-fill" as string]: `${Math.max(0, Math.min(volume * 100, 100))}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
      <audio ref={audioRef} preload="metadata" crossOrigin="anonymous" className="hidden" />
    </main>
  );
}
