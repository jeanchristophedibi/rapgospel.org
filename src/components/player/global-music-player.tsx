import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { SpotifyEmbed, spotifyUriFromEmbedUrl, type SpotifyEmbedHandle } from "@/components/player/spotify-embed";
import { YouTubeEmbed, youtubeIdFromEmbedUrl } from "@/components/player/youtube-embed";
import Link from "next/link";
import { WaveSeek } from "@/components/landing/wave";
import { usePathname } from "next/navigation";
import type { Track } from "@/data/home-data";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import {
  getTrackEmbedUrl,
  getTrackSourceLabel,
  isExternalTrack,
} from "@/lib/track-playback";

// ─── Types ───────────────────────────────────────────────────────────────────

type RepeatMode = "none" | "one" | "all";

function useHoldVibration() {
  const timerRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const stop = useCallback(() => {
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
  }, []);

  const start = useCallback(() => {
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
  }, [stop]);

  useEffect(() => stop, [stop]);

  return {
    onPointerDown: start,
    onPointerUp: stop,
    onPointerCancel: stop,
    onPointerLeave: stop,
  };
}

// ─── Icons ───────────────────────────────────────────────────────────────────

function IconPlay() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M8 6.5v11l9-5.5z" />
    </svg>
  );
}

function IconPause() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
      <path d="M8 6h3v12H8zM13 6h3v12h-3z" />
    </svg>
  );
}

function IconPrev() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M7 6h2v12H7zM17 6.5v11l-7-5.5z" />
    </svg>
  );
}

function IconNext() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M15 6h2v12h-2zM7 17.5v-11l7 5.5z" />
    </svg>
  );
}

function IconQueue() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M5 7h14M5 12h14M5 17h14" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function PlaybackSignal({
  active,
  compact = false,
}: {
  active: boolean;
  compact?: boolean;
}) {
  const heights = compact ? ["h-2", "h-3", "h-2.5"] : ["h-3", "h-5", "h-4"];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-1 rounded-full px-2 py-1 transition-all duration-300 ${
        active ? "bg-brand-600/15 text-brand-600 opacity-100" : "bg-transparent text-current opacity-45"
      }`}
    >
      {heights.map((height, index) => (
        <span
          key={height}
          className={`rg-player-eq-bar w-1 rounded-full ${height} ${active ? "rg-player-eq-bar-active" : ""}`}
          style={{ animationDelay: `${index * 140}ms` }}
        />
      ))}
    </span>
  );
}

// ─── Waveform bar heights (deterministic mock, replace with real data) ────────

function getTrackHref(track: Track) {
  return `/tracks/${track.slug}`;
}

function getArtistHref(track: Track) {
  return `/artists/${encodeURIComponent(track.user.username)}`;
}

// ─── Waveform component ───────────────────────────────────────────────────────

// ─── Transport button ─────────────────────────────────────────────────────────

function TransportBtn({
  onClick,
  label,
  large = false,
  primary = false,
  isDark,
  children,
  disabled = false,
  className = "",
}: {
  onClick?: () => void;
  label: string;
  large?: boolean;
  primary?: boolean;
  isDark: boolean;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const holdVibration = useHoldVibration();
  const size = large ? "h-16 w-16" : "h-10 w-10";
  const base = primary
    ? "bg-brand-600 text-white hover:bg-brand-700 shadow-lg shadow-brand-600/30"
    : isDark
    ? "border border-white/10 bg-white/5 text-white hover:bg-white/10"
    : "border border-stone-200 bg-white text-stone-950 hover:bg-stone-100";

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerDown={disabled ? undefined : holdVibration.onPointerDown}
      onPointerUp={holdVibration.onPointerUp}
      onPointerCancel={holdVibration.onPointerCancel}
      onPointerLeave={holdVibration.onPointerLeave}
      disabled={disabled}
      aria-label={label}
      className={`inline-flex items-center justify-center rounded-full transition duration-300 active:scale-95 ${size} ${base} ${
        primary ? "rg-player-control-primary relative overflow-hidden" : "rg-player-control"
      } ${
        disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer"
      } ${className}`}
    >
      {children}
    </button>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function GlobalMusicPlayer({
  track,
  tracks,
  currentTrackId,
  isPlaying,
  onToggle,
  onPrev,
  onNext,
  onSeek,
  onToggleMute,
  onSelectTrack,
  onOpenExternal,
  takeResume,
  onPosition,
  progress,
}: {
  track: Track | null;
  tracks: Track[];
  currentTrackId: Track["id"] | null;
  isPlaying: boolean;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (value: number) => void;
  onVolumeChange: (value: number) => void;
  onToggleMute: () => void;
  onSelectTrack: (track: Track) => void;
  onOpenExternal: () => void;
  takeResume: () => number;
  onPosition: (seconds: number) => void;
  progress: number;
  currentTime: number;
  duration: number;
  volume: number;
}) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";

  // ── State ──────────────────────────────────────────────────────────────────
  const [queueOpen, setQueueOpen] = useState(false);
  // The player loads a default track; the phone bar only shows once something has been played.
  const [engaged, setEngaged] = useState(false);
  useEffect(() => {
    if (isPlaying) setEngaged(true);
  }, [isPlaying]);
  // The card is tied to the page it was opened on, so navigating closes it.
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const openCard = () => setOpenOn(pathname);
  const closeCard = () => setOpenOn(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("none");
  const [activeEmbedUrl, setActiveEmbedUrl] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // ── Phone puck: tap = play/pause, long press = open the card ──────────────
  const puckTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const puckLongPressed = useRef(false);

  // ── Persist / restore ─────────────────────────────────────────────────────
  useEffect(() => {
    const savedShuffle = localStorage.getItem("rg-player-shuffle");
    const savedRepeat = localStorage.getItem("rg-player-repeat");

    if (savedShuffle === "true") setShuffle(true);
    if (savedRepeat === "one" || savedRepeat === "all") setRepeat(savedRepeat);

  }, []);

  useEffect(() => {
    localStorage.setItem("rg-player-shuffle", String(shuffle));
    localStorage.setItem("rg-player-repeat", repeat);
    // CSS offset hooks (same as before)
    document.documentElement.style.setProperty(
      "--rg-player-offset-mobile",
      // end-of-page room for the floating puck; nothing until something has played
      !track || !engaged ? "0rem" : "4rem"
    );
    document.documentElement.style.setProperty("--rg-player-offset-desktop", !track || !engaged ? "0rem" : "5rem");
  }, [shuffle, repeat, track, engaged]);

  useEffect(() => {
    document.documentElement.style.setProperty("--rg-player-sidebar-right", queueOpen ? "22rem" : "0px");
  }, [queueOpen]);

  // ── Keyboard shortcuts ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!track) return;
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") { e.preventDefault(); onToggle(); }
      if (e.code === "ArrowRight" && !e.shiftKey) onSeek(Math.min(100, progress + 5));
      if (e.code === "ArrowLeft" && !e.shiftKey) onSeek(Math.max(0, progress - 5));
      if (e.code === "ArrowRight" && e.shiftKey) onNext();
      if (e.code === "ArrowLeft" && e.shiftKey) onPrev();
      if (e.key === "m" || e.key === "M") onToggleMute();
      if (e.key === "s" || e.key === "S") setShuffle((v) => !v);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [track, progress, onToggle, onSeek, onNext, onPrev, onToggleMute]);

  // ── External embed ─────────────────────────────────────────────────────────
  const external = isExternalTrack(track);
  // A YouTube video that cannot play here gives way to the title's other platform (Spotify), for this visit.
  const [blockedVideos, setBlockedVideos] = useState<string[]>([]);
  const embedUrl = useMemo(() => {
    if (!track || !external) return null;
    const url = getTrackEmbedUrl(track);
    const blocked = youtubeIdFromEmbedUrl(url);
    if (!blocked || !blockedVideos.includes(blocked)) return url;
    return getTrackEmbedUrl({ ...track, redirect_url: "", external_links: track.external_links.filter((link) => !link.url.includes(blocked)) });
  }, [external, track, blockedVideos]);
  const spotifyUri = spotifyUriFromEmbedUrl(embedUrl);
  const youtubeId = youtubeIdFromEmbedUrl(embedUrl);
  const spotifyRef = useRef<SpotifyEmbedHandle>(null);
  const [spotifyProgress, setSpotifyProgress] = useState({ position: 0, duration: 0 });
  const [previewEnded, setPreviewEnded] = useState(false);
  useEffect(() => { setSpotifyProgress({ position: 0, duration: 0 }); setPreviewEnded(false); }, [spotifyUri, youtubeId]);
  useEffect(() => { if (isPlaying) setPreviewEnded(false); }, [isPlaying]);

  useEffect(() => {
    if (!external || !embedUrl || !isPlaying) { setActiveEmbedUrl(null); return; }
    setActiveEmbedUrl(null);
    const frame = requestAnimationFrame(() => setActiveEmbedUrl(embedUrl));
    return () => cancelAnimationFrame(frame);
  }, [external, embedUrl, isPlaying, track?.id]);

  useEffect(() => {
    if (!external || !isPlaying) {
      return;
    }

    setOpenOn(window.location.pathname);
  }, [external, isPlaying]);

  const puckDown = () => {
    puckLongPressed.current = false;
    puckTimer.current = setTimeout(() => {
      puckLongPressed.current = true;
      navigator.vibrate?.(10);
      openCard();
    }, 450);
  };
  const puckUp = () => { if (puckTimer.current) clearTimeout(puckTimer.current); };
  useEffect(() => () => { if (puckTimer.current) clearTimeout(puckTimer.current); }, []);

  // Escape closes the card; focus moves into it on open.
  useEffect(() => {
    if (!open) return;
    cardRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenOn(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // ── Helpers ────────────────────────────────────────────────────────────────

  // ── Design tokens (matching project DS) ───────────────────────────────────
  const t = {
    panelBg: isDark ? "bg-zinc-950/96 border border-white/10" : "bg-white/96 border border-stone-200",
    shellBg: isDark ? "bg-black/90 border-t border-white/10" : "bg-stone-100/95 border-t border-stone-200",
    subtleBtn: isDark
      ? "border border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10"
      : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50",
    text: isDark ? "text-white" : "text-stone-950",
    muted: isDark ? "text-zinc-400" : "text-stone-500",
    badge: isDark
      ? "border border-white/10 bg-white/5 text-zinc-300"
      : "border border-stone-300 bg-stone-100 text-stone-600",
    miniChip: isDark
      ? "border border-white/10 bg-zinc-950/96 text-white shadow-2xl shadow-black/40"
      : "border border-stone-200 bg-white/96 text-stone-950 shadow-2xl shadow-stone-300/40",
    queueActive: isDark
      ? "border-brand-600/40 bg-brand-600/15 text-white"
      : "border-brand-600/25 bg-brand-200/40 text-stone-950",
    queueIdle: isDark
      ? "border-white/8 bg-white/4 text-zinc-100 hover:border-white/14 hover:bg-white/8"
      : "border-stone-200 bg-white/75 text-stone-900 hover:bg-white",
  };

  if (!track) return null;

  // Spotify tracks report their own progress through the embed; hosted audio uses the provider's.
  // Spotify and YouTube embeds are both driven through their APIs and report their own progress.
  const isSpotify = external && Boolean(spotifyUri || youtubeId);
  const spotifyCard = external && !youtubeId && Boolean(spotifyUri) && !previewEnded;
  // Spotify gives visitors who are not signed in to Spotify a 30 s preview: its length is then far from the title's.
  const spotifyPreview = spotifyCard && spotifyProgress.duration > 0 && spotifyProgress.duration <= 31_000 && (track.duration ?? 0) > 40;
  const shownProgress = isSpotify
    ? (spotifyProgress.duration ? (spotifyProgress.position / spotifyProgress.duration) * 100 : 0)
    : (Number.isFinite(progress) ? progress : 0);
  const handleSeek = (pct: number) => {
    if (isSpotify) spotifyRef.current?.seek((pct / 100) * (spotifyProgress.duration / 1000));
    else onSeek(pct);
  };

  // ─── Shared expanded controls ──────────────────────────────────────────────
  // Rendered twice (mobile bar + desktop panel): only one copy gets the Spotify iframe, or two players fight over playback.
  const embedBlock = (withEmbed: boolean) => (
    <>
      {external ? (
        withEmbed && youtubeId ? (
          <div className={`overflow-hidden rounded-[1.25rem] border ${isDark ? "border-white/10 bg-black" : "border-stone-200 bg-white"}`}>
            <YouTubeEmbed
              ref={spotifyRef}
              videoId={youtubeId}
              onUnavailable={() => setBlockedVideos((ids) => (ids.includes(youtubeId) ? ids : [...ids, youtubeId]))}
              playing={isPlaying}
              onPlayingChange={(playing) => { if (playing !== isPlaying) onToggle(); }}
              takeResume={takeResume}
              onProgress={(position, duration) => { setSpotifyProgress({ position, duration }); if (position > 0) onPosition(position / 1000); }}
              onEnded={() => {
                if (repeat === "one") { spotifyRef.current?.restart(); return true; }
                if (tracks.length > 1) { onNext(); return true; }
                return false;
              }}
            />
          </div>
        ) : withEmbed && spotifyUri ? (
          <div>
            {/* Kept mounted after the preview ends so replay works; our own card replaces Spotify's upsell. */}
            <div className={previewEnded ? "h-0 overflow-hidden" : `overflow-hidden rounded-[1.25rem] border ${isDark ? "border-white/10 bg-black" : "border-stone-200 bg-white"}`}>
              <SpotifyEmbed
                ref={spotifyRef}
                uri={spotifyUri}
                playing={isPlaying}
                onPlayingChange={(playing) => { if (playing !== isPlaying) onToggle(); }}
                takeResume={takeResume}
              onProgress={(position, duration) => { setSpotifyProgress({ position, duration }); if (position > 0) onPosition(position / 1000); }}
                onEnded={() => {
                  // Continuous play: chain to the next track (or replay with repeat one) instead of stopping.
                  if (repeat === "one") { spotifyRef.current?.restart(); return true; }
                  if (tracks.length > 1) { onNext(); return true; }
                  setPreviewEnded(true);
                  return false;
                }}
              />
            </div>
            {previewEnded ? (
              <div className={`rounded-[1.25rem] border p-4 ${isDark ? "border-brand-600/30 bg-brand-600/10" : "border-brand-600/30 bg-brand-200/40"}`}>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">{locale === "fr" ? "Extrait terminé" : "Preview ended"}</p>
                <p className={`mt-1 text-sm ${isDark ? "text-zinc-300" : "text-stone-700"}`}>
                  {locale === "fr" ? "Connecte-toi à Spotify pour écouter le titre en entier." : "Sign in to Spotify to hear the full track."}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={track.redirect_url || `https://open.spotify.com/${spotifyUri.split(":").slice(1).join("/")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand-600 px-4 text-sm font-semibold"
                  >
                    {locale === "fr" ? "Écouter en entier sur Spotify" : "Listen in full on Spotify"}
                  </a>
                  <button
                    type="button"
                    onClick={onNext}
                    className={`inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-semibold ${t.subtleBtn}`}
                  >
                    {locale === "fr" ? "Morceau suivant" : "Next track"}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : activeEmbedUrl && withEmbed ? (
          <div className={`overflow-hidden rounded-[1.5rem] border ${isDark ? "border-white/10 bg-black" : "border-stone-200 bg-white"}`}>
            <iframe
              src={activeEmbedUrl}
              title={`${track.title} embed`}
              className="h-[352px] w-full"
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        ) : (
          <div className={`rounded-[1.5rem] border p-4 ${isDark ? "border-white/10 bg-white/[0.04] text-zinc-300" : "border-stone-200 bg-stone-50 text-stone-600"}`}>
            <p className="text-sm">
              {locale === "fr" ? "Aucun lecteur embarqué disponible pour cette plateforme." : "No embedded player is available for this platform."}
            </p>
            <button
              type="button"
              onClick={onOpenExternal}
              className={isDark ? "mt-3 inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-zinc-200" : "mt-3 inline-flex items-center justify-center rounded-full bg-stone-950 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800"}
            >
              {locale === "fr" ? "Ouvrir la source" : "Open source"}
            </button>
          </div>
        )
      ) : null}
    </>
  );

  // ─── Queue panel ───────────────────────────────────────────────────────────
  const queuePanel = (
    <div className="flex h-full flex-col">
      <div className={`px-5 py-4 ${isDark ? "border-b border-white/10" : "border-b border-stone-200"}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${t.muted}`}>
              {locale === "fr" ? "File de lecture" : "Playback queue"}
            </p>
            <h3 className="mt-2 text-2xl font-black tracking-tight">
              {locale === "fr" ? "Playlist active" : "Current queue"}
            </h3>
            <p className={`mt-1 text-sm ${t.muted}`}>
              {locale === "fr"
                ? `${tracks.length} titres dans la file actuelle.`
                : `${tracks.length} tracks in the current queue.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQueueOpen(false)}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${t.subtleBtn}`}
            aria-label={locale === "fr" ? "Fermer la file" : "Close queue"}
          >
            <IconClose />
          </button>
        </div>
      </div>

      <div className={`px-5 py-3 ${isDark ? "border-b border-white/10 bg-white/[0.03]" : "border-b border-stone-200 bg-stone-50"}`}>
        <p className={`text-[10px] font-semibold uppercase tracking-[0.22em] ${t.muted}`}>
          {locale === "fr" ? "En lecture" : "Now playing"}
        </p>
        <div className="mt-3 flex items-center gap-3">
          <ImageWithFallback
        key={`cover-${track.id}`}
            src={track.cover_url.small}
            alt={track.title}
            width={44}
            height={44}
            className={`rg-track-in h-11 w-11 shrink-0 rounded-xl object-cover ${isDark ? "border border-white/10" : "border border-stone-200"}`}
          />
          <div className="min-w-0 flex-1">
            <Link
              href={getTrackHref(track)}
              className="block truncate text-sm font-semibold hover:underline"
            >
              {track.title}
            </Link>
            <Link
              href={getArtistHref(track)}
              className={`block truncate text-xs hover:underline ${t.muted}`}
            >
              {track.user.full_name || track.user.username}
            </Link>
          </div>
          <PlaybackSignal active={isPlaying} compact />
          <span className={`rounded-full border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] ${t.badge}`}>
            {locale === "fr" ? "Actif" : "Active"}
          </span>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        <div className="space-y-1.5">
          {tracks.map((item) => {
            const active = item.id === currentTrackId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => { onSelectTrack(item); }}
                className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition ${active
                  ? isDark
                    ? "border-white/15 bg-white/10 text-white"
                    : "border-stone-300 bg-stone-100 text-stone-950"
                  : isDark
                    ? "border-transparent bg-transparent text-zinc-200 hover:border-white/10 hover:bg-white/5"
                    : "border-transparent bg-transparent text-stone-800 hover:border-stone-200 hover:bg-stone-50"
                }`}
              >
                <ImageWithFallback
                  src={item.cover_url.small}
                  alt={item.title}
                  width={42}
                  height={42}
                  className={`h-10.5 w-10.5 shrink-0 rounded-xl object-cover ${isDark ? "border border-white/10" : "border border-stone-200"}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium leading-tight">{item.title}</p>
                  <p className={`mt-1 truncate text-xs ${active ? (isDark ? "text-zinc-300" : "text-stone-600") : t.muted}`}>
                    {item.user.full_name || item.user.username}
                  </p>
                </div>
                {active ? <PlaybackSignal active={isPlaying} compact /> : null}
                <div className="shrink-0 text-right">
                  <span className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] ${active
                    ? isDark
                      ? "border-white/15 bg-white/10 text-white"
                      : "border-stone-300 bg-white text-stone-950"
                    : t.badge}`}>
                    {active
                      ? (locale === "fr" ? "En cours" : "Playing")
                      : getTrackSourceLabel(item, locale)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const desktopQueueSidebar = (
    <div
      inert={!queueOpen}
      className={`[view-transition-name:rg-queue] fixed inset-y-0 right-0 z-[60] hidden w-[22rem] md:block transition-transform duration-300 ${
        queueOpen ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-full opacity-0"
      }`}
    >
      <div className={`h-full ${isDark ? "border-l border-white/10 bg-black text-white" : "border-l border-stone-200 bg-white text-stone-950"}`}>
        {queuePanel}
      </div>
    </div>
  );

  // ─── Track meta row (shared) ───────────────────────────────────────────────
  const trackMeta = (size: "sm" | "md" = "md") => (
    <div className="flex items-center gap-3 min-w-0 flex-1">
      <ImageWithFallback
        key={`cover-${track.id}`}
        src={size === "md" ? track.cover_url.medium : track.cover_url.small}
        alt={track.title}
        width={size === "md" ? 44 : 36}
        height={size === "md" ? 44 : 36}
        className={`rg-track-in shrink-0 rounded-2xl object-cover ${isDark ? "border border-white/10" : "border border-stone-200"} ${size === "md" ? "h-11 w-11" : "h-9 w-9"}`}
      />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <Link
            href={getTrackHref(track)}
            className={`min-w-0 truncate font-semibold hover:underline ${size === "md" ? "text-sm" : "text-xs"}`}
          >
            {track.title}
          </Link>
          <PlaybackSignal active={isPlaying} compact={size === "sm"} />
        </div>
        <div className="mt-0.5 flex items-center gap-2">
          <Link
            href={getArtistHref(track)}
            className={`truncate text-xs hover:underline ${t.muted}`}
          >
            {track.user.full_name || track.user.username}
          </Link>
          <span className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] ${t.badge}`}>
            {getTrackSourceLabel(track, locale)}
          </span>
        </div>
      </div>
    </div>
  );

  const queueButton = (
    <button
      type="button"
      onClick={() => setQueueOpen((v) => !v)}
      aria-expanded={queueOpen}
      aria-label={queueOpen ? (locale === "fr" ? "Fermer la file" : "Close queue") : (locale === "fr" ? "Ouvrir la file" : "Open queue")}
      className={`rg-popup-trigger hidden h-10 w-10 shrink-0 items-center justify-center rounded-full md:inline-flex ${t.subtleBtn}`}
    >
      <IconQueue />
    </button>
  );

  return (
    <>
      {engaged ? (
        <>
          {open ? (
            <div aria-hidden="true" onClick={closeCard} className="fixed inset-0 z-40 bg-black/55 md:bg-transparent" />
          ) : null}

          {/* Stays mounted when closed so the Spotify/YouTube iframe keeps playing; inert hides it from keyboard and screen readers. */}
          <div
            ref={cardRef}
            role="dialog"
            aria-label={locale === "fr" ? "Lecteur" : "Player"}
            tabIndex={-1}
            inert={!open}
            className={`[view-transition-name:rg-player] fixed inset-x-3 bottom-[calc(var(--rg-tabbar-h,4rem)+env(safe-area-inset-bottom)+5.75rem)] z-50 overflow-y-auto rounded-[1.25rem] outline-none transition-[max-height,opacity] duration-300 md:inset-x-auto md:bottom-[6.25rem] md:right-[calc(1.5rem+var(--rg-player-sidebar-right,0px))] md:w-[24rem] ${t.panelBg} ${isDark ? "text-white" : "text-stone-950"} ${open ? "max-h-[min(32rem,calc(100dvh-var(--rg-tabbar-h,4rem)-10.5rem))] opacity-100 shadow-2xl shadow-black/50 md:max-h-[calc(100dvh-8rem)]" : "pointer-events-none max-h-0 border-transparent opacity-0"}`}
          >
            <div className="space-y-3 p-3">
              {/* Spotify's card already shows the cover, the title and the artist: ours would say it twice. */}
              {spotifyCard ? null : (
                <div className="flex items-center gap-3">
                  {trackMeta("md")}
                  {queueButton}
                </div>
              )}
              {embedBlock(true)}
              {spotifyPreview ? (
                <div className={`rounded-[1.25rem] border p-3 ${isDark ? "border-brand-600/30 bg-brand-600/10" : "border-brand-600/30 bg-brand-200/40"}`}>
                  <p className={`text-sm ${isDark ? "text-zinc-200" : "text-stone-800"}`}>
                    {locale === "fr" ? "Spotify ne joue qu’un extrait de 30 secondes. Connecte-toi à Spotify dans ce navigateur puis recharge la page, ou écoute le titre directement sur Spotify." : "Spotify only plays a 30-second preview. Sign in to Spotify in this browser and reload the page, or listen on Spotify itself."}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <a href="https://accounts.spotify.com/login" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand-600 px-4 text-sm font-semibold text-[#0f1a00]">
                      {locale === "fr" ? "Se connecter à Spotify" : "Sign in to Spotify"}
                    </a>
                    <a href={track.redirect_url || `https://open.spotify.com/${(spotifyUri ?? "").split(":").slice(1).join("/")}`} target="_blank" rel="noreferrer" className={`inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-semibold ${t.subtleBtn}`}>
                      {locale === "fr" ? "Écouter sur Spotify" : "Listen on Spotify"}
                    </a>
                  </div>
                </div>
              ) : null}
              {/* Spotify's card has its own play button and progress, and must stay visible: ours would be a second player. */}
              {spotifyCard ? null : <WaveSeek
                progress={Math.min(100, Math.max(0, shownProgress))}
                onSeek={handleSeek}
                label={locale === "fr" ? "Progression" : "Progress"}
                isDark={isDark}
                disabled={external && !isSpotify}
                className="h-8"
              />}
              <div className="flex items-center justify-center gap-6">
                <TransportBtn onClick={onPrev} label={locale === "fr" ? "Titre précédent" : "Previous"} isDark={isDark}><IconPrev /></TransportBtn>
                {spotifyCard ? null : (
                  <TransportBtn onClick={onToggle} label={isPlaying ? "Pause" : "Play"} large primary isDark={isDark}>
                    {isPlaying ? <IconPause /> : <IconPlay />}
                  </TransportBtn>
                )}
                <TransportBtn onClick={onNext} label={locale === "fr" ? "Titre suivant" : "Next"} isDark={isDark}><IconNext /></TransportBtn>
                {spotifyCard ? queueButton : null}
              </div>
            </div>
          </div>

          {/* Points at the puck the card comes from. Beside the card, not in it: the card scrolls and would cut it off. */}
          {open ? (
            <span aria-hidden="true" className="pointer-events-none fixed bottom-[calc(var(--rg-tabbar-h,4rem)+env(safe-area-inset-bottom)+5.25rem)] right-[2.125rem] z-50 h-4 w-4 rotate-45 rounded-br-[4px] [clip-path:polygon(100%_0,100%_100%,0_100%)] md:bottom-[5.75rem] md:right-[calc(2.875rem+var(--rg-player-sidebar-right,0px))] bg-brand-500" />
          ) : null}

          {/* Phone: tap = play/pause, long press = card. Desktop: click = card. */}
          <button
            type="button"
            onClick={() => {
              if (puckLongPressed.current) { puckLongPressed.current = false; return; }
              if (isDesktop) { if (open) closeCard(); else openCard(); } else onToggle();
            }}
            onPointerDown={puckDown}
            onPointerUp={puckUp}
            onPointerCancel={puckUp}
            onPointerLeave={puckUp}
            onContextMenu={(e) => { e.preventDefault(); openCard(); }}
            onKeyDown={(e) => { if (e.key === "ArrowUp") openCard(); }}
            aria-expanded={open}
            aria-label={isDesktop ? `${locale === "fr" ? "Lecteur" : "Player"} · ${track.title}` : `${isPlaying ? "Pause" : "Play"} · ${track.title}`}
            className="rg-popup-trigger [view-transition-name:rg-puck] fixed bottom-[calc(var(--rg-tabbar-h,4rem)+env(safe-area-inset-bottom)+0.75rem)] right-3 z-50 h-[60px] w-[60px] select-none rounded-full shadow-xl shadow-black/50 [-webkit-touch-callout:none] md:bottom-6 md:right-[calc(1.5rem+var(--rg-player-sidebar-right,0px))]"
          >
            <ImageWithFallback
              key={`cover-${track.id}`}
              src={track.cover_url.small}
              alt=""
              width={50}
              height={50}
              className={`rg-track-in absolute inset-[5px] h-[50px] w-[50px] rounded-full object-cover ${isPlaying ? "animate-[spin_12s_linear_infinite]" : ""}`}
            />
            <svg viewBox="0 0 60 60" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle cx="30" cy="30" r="28" fill="none" strokeWidth="3" className={isDark ? "stroke-white/20" : "stroke-stone-300"} />
              <circle
                cx="30" cy="30" r="28" fill="none" strokeWidth="3" strokeLinecap="round"
                className="stroke-brand-500 transition-[stroke-dashoffset] duration-300"
                strokeDasharray={2 * Math.PI * 28}
                strokeDashoffset={2 * Math.PI * 28 * (1 - Math.min(100, Math.max(0, shownProgress)) / 100)}
              />
            </svg>
            <span className="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-brand-500 text-black [&_svg]:h-3 [&_svg]:w-3">
              {isPlaying ? <IconPause /> : <IconPlay />}
            </span>
          </button>
        </>
      ) : null}

      {desktopQueueSidebar}
    </>
  );
}
