"use client";

import { type ReactNode } from "react";

// Shared pieces of the "Lecteur" pages: one big lime play action, plain numbered lists, cover rails.

export function formatDuration(seconds?: number | null) {
  if (!seconds || seconds <= 0) return "";
  return `${Math.floor(seconds / 60)}:${String(Math.round(seconds) % 60).padStart(2, "0")}`;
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

function PlayIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path fill="currentColor" d="M7 4.5v15l12-7.5z" /></svg>;
}

function PauseIcon({ className = "h-6 w-6" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>;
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

export function MonoLabel({ children, isDark, className = "" }: { children: ReactNode; isDark: boolean; className?: string }) {
  const t = useLecteurTheme(isDark);
  return <p className={`font-mono text-xs uppercase tracking-[0.14em] ${t.muted} ${className}`}>{children}</p>;
}
