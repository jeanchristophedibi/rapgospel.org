import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { SpotifyEmbed, spotifyUriFromEmbedUrl, type SpotifyEmbedHandle } from "@/components/player/spotify-embed";
import { YouTubeEmbed, youtubeIdFromEmbedUrl } from "@/components/player/youtube-embed";
import Link from "next/link";
import type { Track } from "@/data/home-data";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";
import { usePreferences } from "@/components/ui/preferences-provider";
import {
  getTrackActionLabel,
  getTrackEmbedUrl,
  getTrackSourceLabel,
  isExternalTrack,
} from "@/lib/track-playback";

// ─── Types ───────────────────────────────────────────────────────────────────

type FloatingPosition = { x: number; y: number };
type MobileMode = "expanded" | "docked" | "floating";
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

function IconShuffle({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={`h-4 w-4 transition-opacity ${active ? "opacity-100" : "opacity-40"}`}
    >
      <path d="M16 3h5v5" />
      <path d="M4 20 21 3" />
      <path d="M21 16v5h-5" />
      <path d="M15 15l6 6" />
      <path d="M4 4l5 5" />
    </svg>
  );
}

function IconRepeat({ mode }: { mode: RepeatMode }) {
  const active = mode !== "none";
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={`h-4 w-4 transition-opacity ${active ? "opacity-100" : "opacity-40"}`}
    >
      <path d="M17 2l4 4-4 4" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <path d="M7 22l-4-4 4-4" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
      {mode === "one" && (
        <text x="10" y="14" fontSize="6" fill="currentColor" stroke="none" fontWeight="bold">
          1
        </text>
      )}
    </svg>
  );
}

function IconVolumeFull() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M11 5 6.5 9H3v6h3.5L11 19z" />
      <path d="M15.5 9.5a4 4 0 0 1 0 5" />
      <path d="M18.5 7a8 8 0 0 1 0 10" />
    </svg>
  );
}

function IconVolumeLow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M11 5 6.5 9H3v6h3.5L11 19z" />
      <path d="M15.5 9.5a4 4 0 0 1 0 5" />
    </svg>
  );
}

function IconVolumeMute() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="M11 5 6.5 9H3v6h3.5L11 19z" />
      <path d="m16 9 5 5M21 9l-5 5" />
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

function IconChevronDown() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="m7 10 5 5 5-5" />
    </svg>
  );
}

function IconChevronUp() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="m7 14 5-5 5 5" />
    </svg>
  );
}

function IconDots() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
      <circle cx="5" cy="6" r="1.4" />
      <circle cx="15" cy="6" r="1.4" />
      <circle cx="5" cy="14" r="1.4" />
      <circle cx="15" cy="14" r="1.4" />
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

function generateWaveBars(seed: string, count = 40): number[] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return Array.from({ length: count }, (_, i) => {
    const v = Math.sin((hash + i * 7.3) * 0.4) * 0.5 + Math.sin((hash + i * 2.1) * 0.9) * 0.3 + 0.2;
    return Math.max(0.08, Math.min(1, Math.abs(v)));
  });
}

function getTrackHref(track: Track) {
  return `/tracks/${track.slug}`;
}

function getArtistHref(track: Track) {
  return `/artists/${track.user.full_name || track.user.username}`;
}

// ─── Waveform component ───────────────────────────────────────────────────────

function Waveform({
  progress,
  onSeek,
  trackId,
  isDark,
  disabled = false,
  compact = false,
}: {
  progress: number;
  onSeek: (value: number) => void;
  trackId: string;
  isDark: boolean;
  disabled?: boolean;
  compact?: boolean;
}) {
  const bars = useMemo(() => generateWaveBars(trackId), [trackId]);
  const containerRef = useRef<HTMLDivElement>(null);
  const height = compact ? 28 : 40;

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const pct = ((event.clientX - rect.left) / rect.width) * 100;
    onSeek(Math.max(0, Math.min(100, pct)));
  };

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      className={`flex items-end gap-[2px] w-full ${disabled ? "cursor-default" : "cursor-pointer"}`}
      style={{ height }}
      aria-label="Seek bar"
      role={disabled ? undefined : "slider"}
    >
      {bars.map((h, i) => {
        const pct = (i / bars.length) * 100;
        const active = pct <= progress;
        const barH = Math.max(compact ? 4 : 5, h * height);
        return (
          <div
            key={i}
            style={{
              height: barH,
              flex: 1,
              borderRadius: 2,
              transition: "background 0.15s",
              background: active
                ? "#A4EE22"
                : isDark ? "rgba(255,255,255,0.15)" : "rgba(12,10,9,0.12)",
            }}
          />
        );
      })}
    </div>
  );
}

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
  onVolumeChange,
  onToggleMute,
  onSelectTrack,
  onOpenExternal,
  progress,
  currentTime,
  duration,
  volume,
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
  progress: number;
  currentTime: number;
  duration: number;
  volume: number;
}) {
  const { theme, locale } = usePreferences();
  const isDark = theme === "dark";
  const shuffleHoldVibration = useHoldVibration();
  const repeatHoldVibration = useHoldVibration();
  const muteHoldVibration = useHoldVibration();
  const miniPlayHoldVibration = useHoldVibration();

  // ── State ──────────────────────────────────────────────────────────────────
  const [queueOpen, setQueueOpen] = useState(false);
  const [mobileMode, setMobileMode] = useState<MobileMode>("floating");
  const [desktopCollapsed, setDesktopCollapsed] = useState(true);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("none");
  const [miniPos, setMiniPos] = useState<FloatingPosition>({ x: 0, y: 0 });
  const [desktopPos, setDesktopPos] = useState<FloatingPosition>({ x: 0, y: 0 });
  // The collapsed chip leaves its bottom-right corner only once the user has moved the panel.
  const [desktopMoved, setDesktopMoved] = useState(false);
  const [activeEmbedUrl, setActiveEmbedUrl] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // ── Drag refs ──────────────────────────────────────────────────────────────
  const miniDragOffset = useRef<FloatingPosition>({ x: 0, y: 0 });
  const miniDragging = useRef(false);
  const miniMoved = useRef(false);
  const miniDragTimer = useRef<number | null>(null);

  const deskDragOffset = useRef<FloatingPosition>({ x: 0, y: 0 });
  const deskMoved = useRef(false);

  // ── Swipe refs (mobile) ────────────────────────────────────────────────────
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  // ── Persist / restore ─────────────────────────────────────────────────────
  useEffect(() => {
    const saved = localStorage.getItem("rg-player-mobile-mode-v2");
    const savedMiniPos = localStorage.getItem("rg-player-mini-pos");
    const savedDeskPos = localStorage.getItem("rg-player-desk-pos-v2");
    const savedShuffle = localStorage.getItem("rg-player-shuffle");
    const savedRepeat = localStorage.getItem("rg-player-repeat");

    if (saved === "floating" || saved === "docked") setMobileMode(saved);
    else setMobileMode("docked");
    setDesktopCollapsed(true);
    if (savedShuffle === "true") setShuffle(true);
    if (savedRepeat === "one" || savedRepeat === "all") setRepeat(savedRepeat);

    const fallbackMini = { x: Math.max(12, window.innerWidth - 282), y: Math.max(72, window.innerHeight - 104) };
    if (savedMiniPos) {
      try { const p = JSON.parse(savedMiniPos); if (typeof p.x === "number") setMiniPos({ x: Math.min(Math.max(10, p.x), Math.max(10, window.innerWidth - 282)), y: Math.min(Math.max(86, p.y), Math.max(86, window.innerHeight - 76)) }); else setMiniPos(fallbackMini); }
      catch { setMiniPos(fallbackMini); }
    } else setMiniPos(fallbackMini);

    const fallbackDesk = { x: Math.max(16, window.innerWidth - 464), y: Math.max(80, window.innerHeight - 600) };
    if (savedDeskPos) {
      try { const p = JSON.parse(savedDeskPos); if (typeof p.x === "number") { setDesktopPos(p); setDesktopMoved(true); } else setDesktopPos(fallbackDesk); }
      catch { setDesktopPos(fallbackDesk); }
    } else setDesktopPos(fallbackDesk);
  }, []);

  useEffect(() => {
    localStorage.setItem("rg-player-mobile-mode-v2", mobileMode);
    localStorage.setItem("rg-player-desk-collapsed", String(desktopCollapsed));
    localStorage.setItem("rg-player-mini-pos", JSON.stringify(miniPos));
    if (desktopMoved) localStorage.setItem("rg-player-desk-pos-v2", JSON.stringify(desktopPos));
    localStorage.setItem("rg-player-shuffle", String(shuffle));
    localStorage.setItem("rg-player-repeat", repeat);
    // CSS offset hooks (same as before)
    document.documentElement.style.setProperty(
      "--rg-player-offset-mobile",
      mobileMode === "expanded" ? "8.25rem" : mobileMode === "docked" ? "4.75rem" : "1.5rem"
    );
    document.documentElement.style.setProperty("--rg-player-offset-desktop", desktopCollapsed ? "1.5rem" : "7rem");
  }, [desktopCollapsed, desktopMoved, desktopPos, miniPos, mobileMode, shuffle, repeat]);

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
  const embedUrl = useMemo(() => (track && external ? getTrackEmbedUrl(track) : null), [external, track]);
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

    setDesktopCollapsed(false);
    setMobileMode("expanded");
  }, [external, isPlaying, track?.id]);

  // ── Clamp / snap helpers ───────────────────────────────────────────────────
  const clampMini = (pos: FloatingPosition) => ({
    x: Math.min(Math.max(10, pos.x), Math.max(10, window.innerWidth - 282)),
    y: Math.min(Math.max(86, pos.y), Math.max(86, window.innerHeight - 76)),
  });
  const snapMini = (pos: FloatingPosition) => {
    const c = clampMini(pos);
    return { x: c.x + 136 < window.innerWidth / 2 ? 10 : Math.max(10, window.innerWidth - 282), y: c.y };
  };
  const clampDesk = (pos: FloatingPosition) => ({
    x: Math.min(Math.max(16, pos.x), Math.max(16, window.innerWidth - 464)),
    y: Math.min(Math.max(80, pos.y), Math.max(80, window.innerHeight - 220)),
  });

  // ── Mini-chip drag (mobile floating) ──────────────────────────────────────
  const clearMiniTimer = () => {
    if (miniDragTimer.current !== null) { clearTimeout(miniDragTimer.current); miniDragTimer.current = null; }
  };

  const handleMiniPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    miniMoved.current = false;
    miniDragging.current = false;
    miniDragOffset.current = { x: e.clientX - miniPos.x, y: e.clientY - miniPos.y };
    clearMiniTimer();
    miniDragTimer.current = window.setTimeout(() => { miniDragging.current = true; }, 400);

    const onMove = (ev: PointerEvent) => {
      if (!miniDragging.current) return;
      miniMoved.current = true;
      setMiniPos(clampMini({ x: ev.clientX - miniDragOffset.current.x, y: ev.clientY - miniDragOffset.current.y }));
    };
    const onUp = () => {
      clearMiniTimer();
      if (miniDragging.current) setMiniPos((p) => snapMini(p));
      miniDragging.current = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp, { once: true });
  };

  // ── Desktop panel drag ─────────────────────────────────────────────────────
  const handleDeskDragStart = (e: React.PointerEvent<HTMLElement>) => {
    deskMoved.current = false;
    deskDragOffset.current = { x: e.clientX - desktopPos.x, y: e.clientY - desktopPos.y };
    const onMove = (ev: PointerEvent) => {
      deskMoved.current = true;
      setDesktopMoved(true);
      setDesktopPos(clampDesk({ x: ev.clientX - deskDragOffset.current.x, y: ev.clientY - deskDragOffset.current.y }));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp, { once: true });
  };

  // ── Swipe gestures (mobile docked bar) ────────────────────────────────────
  const handleSwipeTouchStart = (e: React.TouchEvent) => {
    swipeStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const handleSwipeTouchEnd = (e: React.TouchEvent) => {
    if (!swipeStart.current) return;
    const dx = e.changedTouches[0].clientX - swipeStart.current.x;
    const dy = e.changedTouches[0].clientY - swipeStart.current.y;
    swipeStart.current = null;
    const absX = Math.abs(dx), absY = Math.abs(dy);
    if (absX < 10 && absY < 10) return;
    if (absX > absY) {
      // horizontal → prev / next
      if (dx < -40) onNext();
      else if (dx > 40) onPrev();
    } else {
      // vertical
      if (dy < -40 && mobileMode !== "expanded") setMobileMode("expanded");
      if (dy > 40 && mobileMode === "expanded") setMobileMode("docked");
      if (dy > 40 && mobileMode === "docked") setMobileMode("floating");
    }
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const pad = (n: number) => String(n).padStart(2, "0");
  const fmt = (s: number) => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
  const cycleRepeat = () => setRepeat((r) => r === "none" ? "all" : r === "all" ? "one" : "none");
  const VolumeIcon = volume <= 0 ? IconVolumeMute : volume < 0.5 ? IconVolumeLow : IconVolumeFull;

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
  const shownProgress = isSpotify
    ? (spotifyProgress.duration ? (spotifyProgress.position / spotifyProgress.duration) * 100 : 0)
    : (Number.isFinite(progress) ? progress : 0);
  const handleSeek = (pct: number) => {
    if (isSpotify) spotifyRef.current?.seek((pct / 100) * (spotifyProgress.duration / 1000));
    else onSeek(pct);
  };

  // ─── Shared expanded controls ──────────────────────────────────────────────
  // Rendered twice (mobile bar + desktop panel): only one copy gets the Spotify iframe, or two players fight over playback.
  const expandedControls = (withEmbed: boolean) => (
    <div className="space-y-4">
      {external ? (
        withEmbed && youtubeId ? (
          <div className={`overflow-hidden rounded-[1.25rem] border ${isDark ? "border-white/10 bg-black" : "border-stone-200 bg-white"}`}>
            <YouTubeEmbed
              ref={spotifyRef}
              videoId={youtubeId}
              playing={isPlaying}
              onPlayingChange={(playing) => { if (playing !== isPlaying) onToggle(); }}
              onProgress={(position, duration) => setSpotifyProgress({ position, duration })}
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
                onProgress={(position, duration) => setSpotifyProgress({ position, duration })}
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

      {/* Waveform */}
      <div className="rounded-[1.4rem] px-2 py-1.5">
        <Waveform
          progress={shownProgress}
          onSeek={handleSeek}
          trackId={String(track.id)}
          isDark={isDark}
          disabled={external && !isSpotify}
        />
        <div className={`mt-1.5 flex justify-between text-[10px] font-medium ${t.muted}`}>
          <span>{isSpotify ? fmt(spotifyProgress.position / 1000) : external ? "0:00" : fmt(currentTime)}</span>
          <span>{isSpotify ? (spotifyProgress.duration ? fmt(spotifyProgress.duration / 1000) : "--:--") : external ? "--:--" : fmt(duration || 0)}</span>
        </div>
      </div>

      {/* Transport row */}
      <div className="flex items-center justify-center gap-2">
        {/* Shuffle */}
        <button
          type="button"
          onClick={() => setShuffle((v) => !v)}
          onPointerDown={shuffleHoldVibration.onPointerDown}
          onPointerUp={shuffleHoldVibration.onPointerUp}
          onPointerCancel={shuffleHoldVibration.onPointerCancel}
          onPointerLeave={shuffleHoldVibration.onPointerLeave}
          aria-label="Shuffle"
          className={`rg-player-control inline-flex h-9 w-9 items-center justify-center rounded-full transition duration-300 active:scale-95 ${t.subtleBtn} ${shuffle ? (isDark ? "!border-brand-600/50 !bg-brand-600/20 !text-brand-200" : "!border-brand-600/30 !bg-brand-200/50 !text-brand-700") : ""}`}
        >
          <IconShuffle active={shuffle} />
        </button>

        {/* Prev */}
        <TransportBtn onClick={onPrev} label="Previous" isDark={isDark}><IconPrev /></TransportBtn>

        {/* Play/Pause */}
        <TransportBtn
          onClick={onToggle}
          label={isPlaying ? "Pause" : "Play"}
          large
          primary
          isDark={isDark}
          className={isPlaying ? "rg-player-control-live" : ""}
        >
          <span className={`relative z-[1] transition-transform duration-300 ${isPlaying ? "scale-100" : "scale-[0.92]"}`}>
            {isPlaying ? <IconPause /> : <IconPlay />}
          </span>
        </TransportBtn>

        {/* Next */}
        <TransportBtn onClick={onNext} label="Next" isDark={isDark}><IconNext /></TransportBtn>

        {/* Repeat */}
        <button
          type="button"
          onClick={cycleRepeat}
          onPointerDown={repeatHoldVibration.onPointerDown}
          onPointerUp={repeatHoldVibration.onPointerUp}
          onPointerCancel={repeatHoldVibration.onPointerCancel}
          onPointerLeave={repeatHoldVibration.onPointerLeave}
          aria-label="Repeat"
          className={`rg-player-control inline-flex h-9 w-9 items-center justify-center rounded-full transition duration-300 active:scale-95 ${t.subtleBtn} ${repeat !== "none" ? (isDark ? "!border-brand-600/50 !bg-brand-600/20 !text-brand-200" : "!border-brand-600/30 !bg-brand-200/50 !text-brand-700") : ""}`}
        >
          <IconRepeat mode={repeat} />
        </button>
      </div>

      {/* Volume row */}
      <div className="mt-1 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={external ? undefined : onToggleMute}
          onPointerDown={external ? undefined : muteHoldVibration.onPointerDown}
          onPointerUp={muteHoldVibration.onPointerUp}
          onPointerCancel={muteHoldVibration.onPointerCancel}
          onPointerLeave={muteHoldVibration.onPointerLeave}
          disabled={external}
          aria-label={volume <= 0 ? "Unmute" : "Mute"}
          className={`rg-player-control inline-flex h-9 w-9 items-center justify-center rounded-full transition duration-300 active:scale-95 ${t.subtleBtn} ${external ? "cursor-not-allowed opacity-40" : ""}`}
        >
          <VolumeIcon />
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          disabled={external}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          className={`rg-range rg-player-range h-5 w-32 sm:w-40 ${external ? "cursor-not-allowed opacity-40" : "cursor-pointer"} accent-white`}
          style={{ ["--rg-range-fill" as string]: `${Math.max(0, Math.min(volume * 100, 100))}%` }}
        />
      </div>

    </div>
  );

  // ─── Queue panel ───────────────────────────────────────────────────────────
  const queuePanel = (
    <div className={`${isDark ? "bg-black/95 text-white shadow-2xl shadow-black/50" : "bg-white text-stone-950 shadow-2xl shadow-stone-300/35"}`}>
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
            aria-label="Close queue"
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

      <div className="max-h-[calc(min(65vh,34rem)-9.75rem)] overflow-auto px-3 py-3">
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
                <PlaybackSignal active={active && isPlaying} compact />
                <div className="shrink-0 text-right">
                  <span className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] ${active
                    ? isDark
                      ? "border-white/15 bg-white/10 text-white"
                      : "border-stone-300 bg-white text-stone-950"
                    : t.badge}`}>
                    {active
                      ? (locale === "fr" ? "En cours" : "Playing")
                      : getTrackActionLabel(item, locale)}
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
      className={`fixed bottom-0 right-0 top-[4.65rem] z-40 hidden w-[22rem] md:block transition-transform duration-300 ${
        queueOpen ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-full opacity-0"
      }`}
    >
      <div className={`flex h-full flex-col ${isDark ? "border-l border-white/10 bg-black text-white" : "border-l border-stone-200 bg-white text-stone-950"}`}>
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

  // ─── Unified mini-chip (mobile floating + desktop collapsed) ──────────────
  const miniChip = ({
    isMobile,
    style,
    visible,
  }: {
    isMobile: boolean;
    style?: React.CSSProperties;
    visible: boolean;
  }) => (
    <div
      role="button"
      tabIndex={0}
      onPointerDown={isMobile ? handleMiniPointerDown : handleDeskDragStart}
      onClick={() => {
        if (miniMoved.current || deskMoved.current) {
          miniMoved.current = false;
          deskMoved.current = false;
          return;
        }
        if (isMobile) setMobileMode("docked");
        else setDesktopCollapsed(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") {
          return;
        }

        event.preventDefault();

        if (isMobile) setMobileMode("docked");
        else setDesktopCollapsed(false);
      }}
      aria-label={isMobile ? "Expand player" : "Show player panel"}
        className={`cursor-grab items-center gap-2 rounded-[2rem] px-2 py-2 text-left transition-all duration-300 ${t.miniChip} ${
          visible ? "translate-y-0 scale-100 opacity-100 pointer-events-auto" : "translate-y-4 scale-95 opacity-0 pointer-events-none"
        } ${isMobile ? "inline-flex w-[17rem] max-w-[calc(100vw-1.25rem)] sm:hidden" : "hidden md:inline-flex"}`}
      style={style}
    >
      <ImageWithFallback
        key={`cover-${track.id}`}
        src={track.cover_url.small}
        alt={track.title}
        width={40}
        height={40}
        className={`rg-track-in h-10 w-10 shrink-0 rounded-[1.25rem] object-cover ${isDark ? "border border-white/10" : "border border-stone-200"}`}
      />
      <div className="min-w-0 flex-1 pl-1 pr-1">
        <div className="flex items-center gap-2">
          <Link
            href={getTrackHref(track)}
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
            className="max-w-[8rem] truncate text-sm font-bold leading-tight hover:underline"
          >
            {track.title}
          </Link>
          <PlaybackSignal active={isPlaying} compact />
        </div>
        <Link
          href={getArtistHref(track)}
          onClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
          className={`block truncate text-[10px] hover:underline ${t.muted}`}
        >
          {track.user.full_name || track.user.username}
        </Link>
      </div>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        onPointerDown={(e) => {
          e.stopPropagation();
          miniPlayHoldVibration.onPointerDown();
        }}
        onPointerUp={miniPlayHoldVibration.onPointerUp}
        onPointerCancel={miniPlayHoldVibration.onPointerCancel}
        onPointerLeave={miniPlayHoldVibration.onPointerLeave}
        aria-label={isPlaying ? "Pause" : "Play"}
        className={`rg-player-control-primary inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white hover:bg-brand-700 shadow-md shadow-brand-600/30 ${isPlaying ? "rg-player-control-live" : ""}`}
      >
        {isPlaying ? <IconPause /> : <IconPlay />}
      </button>
      <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${t.subtleBtn}`}>
        <IconChevronUp />
      </span>
    </div>
  );

  return (
    <>
      {/* ── Mobile floating mini-chip ───────────────────────────────────────── */}
      {mobileMode === "floating"
        ? miniChip({
            isMobile: true,
            visible: true,
            style: miniPos.x > 0 || miniPos.y > 0
              ? { position: "fixed", zIndex: 50, left: `${miniPos.x}px`, top: `${miniPos.y}px` }
              : {
                  position: "fixed",
                  zIndex: 50,
                  right: "1rem",
                  bottom: "calc(var(--rg-player-offset-mobile, 1.5rem) + 1rem)",
                },
          })
        : null}

      {/* ── Desktop collapsed mini-chip ─────────────────────────────────────── */}
      {miniChip({
        isMobile: false,
        visible: desktopCollapsed,
        style: desktopMoved
          ? {
              position: "fixed",
              zIndex: 50,
              left: `${desktopPos.x}px`,
              top: `${desktopPos.y}px`,
            }
          : {
              position: "fixed",
              zIndex: 50,
              right: "1.5rem",
              bottom: "1.5rem",
            },
      })}

      {/* ── Mobile bottom bar ───────────────────────────────────────────────── */}
      {mobileMode !== "floating" ? (
        <div
          onTouchStart={handleSwipeTouchStart}
          onTouchEnd={handleSwipeTouchEnd}
          className={`fixed inset-x-0 bottom-0 z-50 pb-[env(safe-area-inset-bottom)] transition-transform duration-300 md:hidden ${t.shellBg} ${
            mobileMode === "docked"
              ? "translate-y-[calc(100%-5rem)] sm:translate-y-0"
              : "translate-y-0"
          }`}
        >
          <div className="mx-auto max-w-7xl px-3 pb-3 pt-2 sm:px-6">
            <div
              className={`relative overflow-hidden px-3 py-3 transition-[border-radius,box-shadow,transform] duration-500 ${t.panelBg} ${isDark ? "text-white shadow-2xl shadow-black/30" : "text-stone-950 shadow-2xl shadow-stone-300/35"} ${mobileMode === "expanded" ? "scale-100 shadow-[0_26px_80px_rgba(0,0,0,0.32)]" : "scale-[0.985]"}`}
              style={{ borderRadius: "1.75rem" }}
            >
              <div
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{
                  background: "linear-gradient(to right, transparent 5%, #A4EE22 40%, #A4EE22 60%, transparent 95%)",
                  opacity: 0.7,
                }}
              />

              <div className="flex items-center gap-3">
                {trackMeta("md")}

                <button
                  type="button"
                  onClick={() => setQueueOpen((v) => !v)}
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${t.subtleBtn}`}
                  aria-label={queueOpen ? "Close queue" : "Open queue"}
                >
                  <IconQueue />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setQueueOpen(false);
                    setMobileMode((v) => (v === "expanded" ? "docked" : "expanded"));
                  }}
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:hidden ${t.subtleBtn}`}
                  aria-label={mobileMode === "expanded" ? "Minimize" : "Expand"}
                >
                  {mobileMode === "expanded" ? <IconChevronDown /> : <IconChevronUp />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setQueueOpen(false);
                    setMobileMode((v) => (v === "floating" ? "docked" : "floating"));
                  }}
                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:hidden ${t.subtleBtn}`}
                  aria-label="Float player"
                >
                  <IconDots />
                </button>

                <button
                  type="button"
                  onClick={() => { setQueueOpen(false); setDesktopCollapsed((v) => !v); }}
                  className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-full md:inline-flex ${t.subtleBtn}`}
                  aria-label={desktopCollapsed ? "Expand player" : "Collapse player"}
                >
                  {desktopCollapsed ? <IconChevronUp /> : <IconChevronDown />}
                </button>
              </div>

              <div className={`overflow-hidden transition-[max-height,opacity,margin,transform] duration-500 ${mobileMode === "docked" ? "mt-2 max-h-10 translate-y-0 opacity-100" : "mt-0 max-h-0 -translate-y-2 opacity-0"}`}>
                <Waveform
                  progress={shownProgress}
                  onSeek={handleSeek}
                  trackId={String(track.id)}
                  isDark={isDark}
                  disabled={external && !isSpotify}
                  compact
                />
              </div>

              <div className={`overflow-hidden transition-[max-height,opacity,margin,transform] duration-500 ${mobileMode === "expanded" ? "mt-4 max-h-[26rem] translate-y-0 opacity-100" : "mt-0 max-h-0 translate-y-2 opacity-0"}`}>
                {expandedControls(!isDesktop)}
              </div>

              <div className={`overflow-hidden transition-[max-height,opacity,margin,transform] duration-500 ${queueOpen && mobileMode === "expanded" ? "mt-3 max-h-[34rem] translate-y-0 opacity-100" : "mt-0 max-h-0 translate-y-2 opacity-0"}`}>
                <div className={`rounded-[1.6rem] border ${isDark ? "border-white/10 bg-black" : "border-stone-200 bg-white"}`}>
                  {queuePanel}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ── Desktop floating panel ───────────────────────────────────────────── */}
      <div
        className={`fixed z-50 hidden transition-[opacity,transform] duration-300 md:block ${
          desktopCollapsed ? "pointer-events-none translate-y-4 scale-95 opacity-0" : "translate-y-0 scale-100 opacity-100"
        }`}
        style={queueOpen
          ? {
              right: "calc(22rem + 1.5rem)",
              bottom: "1.5rem",
              left: "auto",
              top: "auto",
              width: 448,
              maxHeight: "calc(100vh - 8rem)",
            }
          : {
              left: `${desktopPos.x}px`,
              top: `${desktopPos.y}px`,
              width: 448,
              maxHeight: "calc(100vh - 6.5rem)",
            }}
      >
        <div
          className={`flex h-full flex-col overflow-hidden ${t.panelBg} ${isDark ? "text-white shadow-2xl shadow-black/30" : "text-stone-950 shadow-2xl shadow-stone-300/35"}`}
          style={{ borderRadius: "2rem" }}
        >
          {/* Cover art hero */}
          <div className="relative shrink-0 overflow-hidden" style={{ height: 180, borderRadius: "2rem 2rem 0 0" }}>
            <ImageWithFallback
        key={`cover-${track.id}`}
              src={track.cover_url.medium}
              alt={track.title}
              width={448}
              height={180}
              className={`rg-track-in h-full w-full object-cover ${isPlaying ? "animate-[rg-hero-image-drift_9s_ease-in-out_infinite_alternate]" : ""}`}
            />
            <div
              className="absolute inset-0"
              style={{
                background: isDark
                  ? "linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(164,238,34,0.10) 55%, rgba(9,9,11,0.95) 100%)"
                  : "linear-gradient(to bottom, rgba(255,255,255,0.05) 0%, rgba(164,238,34,0.06) 55%, rgba(255,255,255,0.96) 100%)",
              }}
            />
            {/* drag handle — top left */}
            <button
              type="button"
              onPointerDown={handleDeskDragStart}
              className={`absolute left-3 top-3 inline-flex h-9 w-9 cursor-move items-center justify-center rounded-2xl backdrop-blur-sm ${isDark ? "bg-black/40 text-white hover:bg-black/60" : "bg-white/70 text-stone-950 hover:bg-white/90"}`}
              aria-label="Drag to move"
            >
              <IconDots />
            </button>
            {/* action buttons — top right */}
            <div className="absolute right-3 top-3 flex gap-2">
              <button
                type="button"
                onClick={() => setQueueOpen((v) => !v)}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-sm ${isDark ? "bg-black/40 text-white hover:bg-black/60" : "bg-white/70 text-stone-950 hover:bg-white/90"}`}
                aria-label={queueOpen ? "Close queue" : "Open queue"}
              >
                <IconQueue />
              </button>
              <button
                type="button"
                onClick={() => { setQueueOpen(false); setDesktopCollapsed(true); }}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-sm ${isDark ? "bg-black/40 text-white hover:bg-black/60" : "bg-white/70 text-stone-950 hover:bg-white/90"}`}
                aria-label="Collapse player"
              >
                <IconChevronDown />
              </button>
            </div>
            {/* track info overlay — bottom */}
            <div className="absolute bottom-3 left-4 right-4">
              <div className="flex items-center gap-3">
                <Link
                  href={getTrackHref(track)}
                  className={`min-w-0 truncate text-xl font-black tracking-tight leading-tight hover:underline ${isDark ? "text-white" : "text-stone-950"}`}
                >
                  {track.title}
                </Link>
                <PlaybackSignal active={isPlaying} />
              </div>
              <div className="mt-1 flex items-center gap-2">
                <Link
                  href={getArtistHref(track)}
                  className={`truncate text-sm hover:underline ${t.muted}`}
                >
                  {track.user.full_name || track.user.username}
                </Link>
                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] ${t.badge}`}>
                  {getTrackSourceLabel(track, locale)}
                </span>
              </div>
            </div>
          </div>

          {/* Desktop controls body */}
          <div className="flex-1 overflow-auto px-4 py-4">
            {expandedControls(isDesktop)}
          </div>
        </div>
      </div>

      {desktopQueueSidebar}
    </>
  );
}
