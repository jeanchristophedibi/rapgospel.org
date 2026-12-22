"use client";

import { useEffect, useRef } from "react";

import { currentLine, type LyricsLine } from "@/lib/lyrics-line";

export type { LyricsLine };

// The brand's own typeface (Archivo, the one of the titles), in capitals like them, wide and italic for the line being sung.
const BRAND = { fontFamily: 'var(--font-archivo), "Arial Black", sans-serif' } as const;
const SUNG = { fontStyle: "italic", fontStretch: "112%", fontVariationSettings: '"wdth" 112' } as const;

/** Lyrics that follow the sound: the line being sung lights up, grows and stays in view inside the box; a tap on a line goes there.
 *  The line grows by scaling (the layout, and so the scrolling, does not move); lines are 84% wide so the grown one still fits the box. */
export function SyncedLyrics({ lines, time, live, isDark, onSeek }: {
  lines: LyricsLine[]; time: number; live: boolean; isDark: boolean; onSeek: (seconds: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const active = live ? currentLine(lines, time) : -1;

  useEffect(() => {
    const el = box.current;
    const line = el?.querySelector<HTMLElement>(`[data-line="${active}"]`);
    if (!el || !line) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: line.offsetTop - el.clientHeight / 2 + line.clientHeight / 2, behavior: still ? "auto" : "smooth" });
  }, [active]);

  return (
    <div ref={box} style={BRAND} className="relative mt-4 max-h-[26rem] max-w-prose overflow-y-auto overscroll-contain pr-2 text-lg uppercase leading-8 tracking-wide">
      {lines.map((line, i) => !line.text ? <div key={i} className="h-6" aria-hidden="true" /> : (
        <p key={i} data-line={i} aria-current={i === active ? "true" : undefined} style={i === active ? SUNG : undefined}
          className={`my-1.5 w-[84%] origin-left transition-[transform,color] duration-300 ease-out motion-reduce:transition-none ${i === active ? "scale-[1.18] font-black text-brand-500 motion-safe:animate-[lyric-in_.4s_ease-out]" : live && active >= 0 ? (isDark ? "text-zinc-500" : "text-stone-400") : ""}`}>
          {line.t !== null ? (
            <button type="button" onClick={() => onSeek(line.t as number)} className="w-full rounded-md text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500">{line.text}</button>
          ) : line.text}
        </p>
      ))}
    </div>
  );
}
