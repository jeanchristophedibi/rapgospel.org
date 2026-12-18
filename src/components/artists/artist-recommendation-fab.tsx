"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { VerseCards } from "@/components/system/verse-cards";
import { usePreferences } from "@/components/ui/preferences-provider";

export function ArtistRecommendationFab({ fallbackVerse = "" }: { fallbackVerse?: string }) {
  const pathname = usePathname();
  const { locale, theme } = usePreferences();
  const isDark = theme === "dark";
  const [verseResetKey, setVerseResetKey] = useState(0);

  if (pathname === "/artists/recommend" || pathname.startsWith("/embed") || pathname.startsWith("/smart-link")) {
    return null;
  }

  const copy = locale === "fr"
    ? {
        label: "Recommander un artiste",
        revealVerse: "Afficher le verset",
      }
    : {
        label: "Recommend an artist",
        revealVerse: "Show verse",
      };

  return (
    <div className="fixed bottom-[calc(var(--rg-player-offset-mobile,5rem)+1rem)] right-4 z-40 sm:bottom-[calc(var(--rg-player-offset-desktop,7rem)+1.25rem)] sm:right-5">
      <div className="relative flex flex-col items-end">
        <VerseCards key={`${pathname}-${verseResetKey}`} fallbackVerse={fallbackVerse} />
        <button
          type="button"
          aria-label={copy.revealVerse}
          title={copy.revealVerse}
          onClick={() => setVerseResetKey((value) => value + 1)}
          className="absolute -top-14 left-1/2 z-10 -translate-x-1/2"
        >
          <div className="relative animate-[rg-fab-singer-rise_1.2s_cubic-bezier(0.22,1,0.36,1)_both]">
            <div className="absolute left-1/2 top-[2.3rem] h-5 w-px -translate-x-1/2 bg-brand-600/30" />
            <div className="relative flex flex-col items-center animate-[rg-fab-singer-bounce_1.8s_ease-in-out_infinite]">
              <div className="relative h-5 w-5 rounded-full border border-black/10 bg-[#ffe7d1] shadow-[0_6px_14px_-8px_rgba(0,0,0,0.35)] dark:border-white/10">
                <span className="absolute -top-0.5 left-1/2 h-1.5 w-6 -translate-x-1/2 rounded-full bg-stone-950" />
                <span className="absolute left-[0.15rem] top-0.25 h-1 w-3.5 rounded-full bg-stone-900" />
                <span className="absolute right-[-0.1rem] top-1 h-0.5 w-2 rounded-full bg-stone-950 rotate-[8deg]" />
              </div>
              <div className="relative mt-1 h-6 w-3.5 rounded-t-[0.7rem] rounded-b-[0.8rem] bg-brand-600">
                <span className="absolute -left-2 top-1 h-1 w-2.5 rounded-full bg-brand-600 rotate-[24deg]" />
                <span className="absolute -right-2 top-1 h-1 w-2.5 rounded-full bg-brand-600 rotate-[-28deg]" />
                <span className="absolute -right-2.5 top-3 h-1.5 w-1.5 rounded-full bg-stone-950" />
                <span className="absolute -right-[0.8rem] top-[0.9rem] h-2.5 w-0.5 rounded-full bg-stone-500 rotate-[28deg]" />
              </div>
            </div>
            <span className="absolute -left-4 top-1 text-[8px] font-black text-brand-500 animate-[rg-fab-note-float_1.6s_ease-in-out_infinite]">♪</span>
            <span className="absolute -right-3 top-0 text-[7px] font-black text-brand-400 animate-[rg-fab-note-float_1.6s_ease-in-out_240ms_infinite]">♫</span>
          </div>
        </button>
        <div className={isDark ? "rg-apple-popup-solid border-white/10 bg-zinc-950/90 text-white shadow-xl shadow-black/25" : "rg-apple-popup-solid border-stone-200 bg-white/95 text-stone-950 shadow-xl shadow-stone-300/25"}>
          <Link
            href="/artists/recommend"
            aria-label={copy.label}
            title={copy.label}
            className="flex h-12 w-12 items-center justify-center rounded-full"
          >
            <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white">
              <span className="absolute inset-0 rounded-full bg-brand-500/35 animate-ping" />
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4.5 w-4.5">
                <path d="M12 5v14" />
                <path d="M5 12h14" />
              </svg>
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
